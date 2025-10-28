import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import axios from 'axios';
import * as cheerio from 'cheerio';
import NodeCache from 'node-cache';

// Interface para representar informações dos componentes
interface ComponentInfo {
  name: string;
  description: string;
  props: ComponentProp[];
  examples: ComponentExample[];
  stories: ComponentStory[];
  sourceUrl?: string;
}

interface ComponentProp {
  name: string;
  type: string;
  required: boolean;
  defaultValue?: any;
  description?: string;
  options?: string[];
}

interface ComponentExample {
  name: string;
  description: string;
  code: string;
}

interface ComponentStory {
  name: string;
  description: string;
  args: Record<string, any>;
}

// Configuração do Storybook
const STORYBOOK_CONFIG = {
  baseUrl: process.env.STORYBOOK_URL || 'http://localhost:6006',
  apiUrl: process.env.STORYBOOK_API_URL || 'http://localhost:6006',
  cacheTimeout: parseInt(process.env.CACHE_TIMEOUT || '300'), // 5 minutos
};

// Cache para armazenar dados dos componentes
const cache = new NodeCache({ stdTTL: STORYBOOK_CONFIG.cacheTimeout });

// Classe para fazer scraping do Storybook
class StorybookScraper {
  private baseUrl: string;
  private apiUrl: string;

  constructor(baseUrl: string, apiUrl: string) {
    this.baseUrl = baseUrl;
    this.apiUrl = apiUrl;
  }

  // Buscar lista de stories do Storybook
  async getStoriesList(): Promise<any[]> {
    try {
      const response = await axios.get(`${this.apiUrl}/index.json`);
      // Storybook v7+ usa 'entries' em vez de 'stories'
      const entries = response.data.entries || {};
      return Object.values(entries).filter((entry: any) => entry.type === 'story');
    } catch (error) {
      console.error('Erro ao buscar stories:', error);
      return [];
    }
  }

  // Extrair informações de um componente específico
  async getComponentInfo(componentName: string): Promise<ComponentInfo | null> {
    const cacheKey = `component_${componentName}`;
    const cached = cache.get<ComponentInfo>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      // Buscar entries relacionadas ao componente
      const response = await axios.get(`${this.apiUrl}/index.json`);
      const entries = response.data.entries || {};
      
      const componentEntries = Object.values(entries).filter((entry: any) => 
        entry.title && entry.title.toLowerCase().includes(componentName.toLowerCase())
      );

      if (componentEntries.length === 0) {
        return null;
      }

      // Separar stories e docs
      const stories = componentEntries.filter((entry: any) => entry.type === 'story');
      const docs = componentEntries.filter((entry: any) => entry.type === 'docs');

      // Usar o primeiro story para extrair informações básicas
      const firstStory = stories[0];
      if (!firstStory) {
        return null;
      }

      const storyUrl = `${this.baseUrl}/?path=/story/${(firstStory as any).id}`;
      
      // Fazer scraping da página do story
      const pageResponse = await axios.get(storyUrl);
      const $ = cheerio.load(pageResponse.data);

      // Extrair props do componente
      const props: ComponentProp[] = [];
      
      // Tentar extrair props da documentação
      $('.docblock-argstable tbody tr').each((_, row) => {
        const $row = $(row);
        const name = $row.find('td:first-child').text().trim();
        const type = $row.find('td:nth-child(2)').text().trim();
        const defaultValue = $row.find('td:nth-child(3)').text().trim();
        const description = $row.find('td:last-child').text().trim();
        const required = $row.find('.required').length > 0;

        if (name) {
          props.push({
            name,
            type,
            required,
            defaultValue: defaultValue || undefined,
            description: description || undefined
          });
        }
      });

      // Extrair exemplos/stories
      const examples: ComponentExample[] = [];
      const storiesData: ComponentStory[] = [];

      stories.forEach((story: any) => {
        const storyName = story.name;
        const storyDescription = story.parameters?.docs?.description || '';
        
        // Gerar código de exemplo baseado nos args
        const args = story.args || {};
        let code = `<${componentName}`;
        
        Object.entries(args).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            if (typeof value === 'string') {
              code += ` ${key}="${value}"`;
            } else if (typeof value === 'boolean') {
              if (value) {
                code += ` ${key}`;
              }
            } else {
              code += ` ${key}={${JSON.stringify(value)}}`;
            }
          }
        });

        if (storyName.toLowerCase().includes('children') || 
            storyName.toLowerCase().includes('text') ||
            args.children) {
          code += `>${args.children || 'Conteúdo'}</${componentName}>`;
        } else {
          code += ' />';
        }

        examples.push({
          name: storyName,
          description: storyDescription,
          code
        });

        storiesData.push({
          name: storyName,
          description: storyDescription,
          args
        });
      });

      const componentInfo: ComponentInfo = {
        name: componentName,
        description: (firstStory as any).parameters?.docs?.description || `Componente ${componentName}`,
        props,
        examples,
        stories: storiesData,
        sourceUrl: storyUrl
      };

      // Cachear resultado
      cache.set(cacheKey, componentInfo);
      return componentInfo;

    } catch (error) {
      console.error(`Erro ao extrair informações do componente ${componentName}:`, error);
      return null;
    }
  }

  // Listar todos os componentes disponíveis
  async listComponents(): Promise<string[]> {
    const cacheKey = 'components_list';
    const cached = cache.get<string[]>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await axios.get(`${this.apiUrl}/index.json`);
      const entries = response.data.entries || {};
      const components = new Set<string>();

      Object.values(entries).forEach((entry: any) => {
        if (entry.title && entry.title.includes('/')) {
          const titleParts = entry.title.split('/');
          if (titleParts.length > 1) {
            components.add(titleParts[titleParts.length - 1]);
          }
        }
      });

      const componentsList = Array.from(components);
      cache.set(cacheKey, componentsList);
      return componentsList;

    } catch (error) {
      console.error('Erro ao listar componentes:', error);
      return [];
    }
  }

  // Buscar componentes por termo
  async searchComponents(query: string): Promise<ComponentInfo[]> {
    const components = await this.listComponents();
    const results: ComponentInfo[] = [];

    for (const componentName of components) {
      const componentInfo = await this.getComponentInfo(componentName);
      if (componentInfo) {
        const searchTerm = query.toLowerCase();
        const matches = 
          componentName.toLowerCase().includes(searchTerm) ||
          componentInfo.description.toLowerCase().includes(searchTerm) ||
          componentInfo.props.some(prop => 
            prop.name.toLowerCase().includes(searchTerm) ||
            prop.description?.toLowerCase().includes(searchTerm)
          );

        if (matches) {
          results.push(componentInfo);
        }
      }
    }

    return results;
  }
}

// Instanciar o scraper
const scraper = new StorybookScraper(STORYBOOK_CONFIG.baseUrl, STORYBOOK_CONFIG.apiUrl);

// Criar servidor MCP
const server = new McpServer({
  name: 'storybook-design-system',
  version: '1.0.0'
});

// Ferramenta para listar todos os componentes
server.registerTool(
  'list-components',
  {
    title: 'Listar Componentes',
    description: 'Lista todos os componentes disponíveis no Storybook',
    inputSchema: {},
    outputSchema: {
      components: z.array(z.object({
        name: z.string(),
        description: z.string(),
        propsCount: z.number(),
        examplesCount: z.number(),
        sourceUrl: z.string().optional()
      }))
    }
  },
  async () => {
    try {
      const componentNames = await scraper.listComponents();
      const components = [];

      for (const name of componentNames) {
        const componentInfo = await scraper.getComponentInfo(name);
        if (componentInfo) {
          components.push({
            name: componentInfo.name,
            description: componentInfo.description,
            propsCount: componentInfo.props.length,
            examplesCount: componentInfo.examples.length,
            sourceUrl: componentInfo.sourceUrl
          });
        }
      }

      return {
        content: [{ type: 'text', text: JSON.stringify({ components }, null, 2) }],
        structuredContent: { components }
      };
    } catch (error) {
      return {
        content: [{ 
          type: 'text', 
          text: JSON.stringify({ 
            error: `Erro ao listar componentes: ${error instanceof Error ? error.message : 'Erro desconhecido'}` 
          }, null, 2) 
        }],
        isError: true
      };
    }
  }
);

// Ferramenta para obter informações detalhadas de um componente
server.registerTool(
  'get-component-info',
  {
    title: 'Obter Informações do Componente',
    description: 'Obtém informações detalhadas sobre um componente específico do Storybook',
    inputSchema: {
      componentName: z.string().describe('Nome do componente')
    },
    outputSchema: {
      component: z.object({
        name: z.string(),
        description: z.string(),
        props: z.array(z.object({
          name: z.string(),
          type: z.string(),
          required: z.boolean(),
          defaultValue: z.any().optional(),
          description: z.string().optional(),
          options: z.array(z.string()).optional()
        })),
        examples: z.array(z.object({
          name: z.string(),
          description: z.string(),
          code: z.string()
        })),
        stories: z.array(z.object({
          name: z.string(),
          description: z.string(),
          args: z.record(z.any())
        })),
        sourceUrl: z.string().optional()
      })
    }
  },
  async ({ componentName }: { componentName: string }) => {
    try {
      const component = await scraper.getComponentInfo(componentName);

      if (!component) {
        const availableComponents = await scraper.listComponents();
        return {
          content: [{ 
            type: 'text', 
            text: JSON.stringify({ 
              error: `Componente '${componentName}' não encontrado. Componentes disponíveis: ${availableComponents.join(', ')}` 
            }, null, 2) 
          }],
          isError: true
        };
      }

      return {
        content: [{ type: 'text', text: JSON.stringify({ component }, null, 2) }],
        structuredContent: { component }
      };
    } catch (error) {
      return {
        content: [{ 
          type: 'text', 
          text: JSON.stringify({ 
            error: `Erro ao obter informações do componente: ${error instanceof Error ? error.message : 'Erro desconhecido'}` 
          }, null, 2) 
        }],
        isError: true
      };
    }
  }
);

// Ferramenta para gerar código de um componente
server.registerTool(
  'generate-component-code',
  {
    title: 'Gerar Código do Componente',
    description: 'Gera código JSX para um componente com propriedades específicas',
    inputSchema: {
      componentName: z.string().describe('Nome do componente'),
      props: z.record(z.any()).optional().describe('Propriedades do componente'),
      children: z.string().optional().describe('Conteúdo do componente (para componentes que aceitam children)')
    },
    outputSchema: {
      code: z.string(),
      component: z.string(),
      props: z.record(z.any()).optional()
    }
  },
  async ({ componentName, props = {}, children }: { componentName: string; props?: Record<string, any>; children?: string }) => {
    try {
      const component = await scraper.getComponentInfo(componentName);

      if (!component) {
        const availableComponents = await scraper.listComponents();
        return {
          content: [{ 
            type: 'text', 
            text: JSON.stringify({ 
              error: `Componente '${componentName}' não encontrado. Componentes disponíveis: ${availableComponents.join(', ')}` 
            }, null, 2) 
          }],
          isError: true
        };
      }

      // Gerar código JSX
      let code = `<${component.name}`;
      
      // Adicionar propriedades
      const propsToAdd = { ...props };
      if (children && (component.name === 'Button' || component.name === 'Card')) {
        // Para componentes que aceitam children, não incluir children nas props
      }

      Object.entries(propsToAdd).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (typeof value === 'string') {
            code += ` ${key}="${value}"`;
          } else if (typeof value === 'boolean') {
            if (value) {
              code += ` ${key}`;
            }
          } else {
            code += ` ${key}={${JSON.stringify(value)}}`;
          }
        }
      });

      if (children) {
        code += `>${children}</${component.name}>`;
      } else {
        code += ' />';
      }

      return {
        content: [{ type: 'text', text: JSON.stringify({ code, component: component.name, props: propsToAdd }, null, 2) }],
        structuredContent: { code, component: component.name, props: propsToAdd }
      };
    } catch (error) {
      return {
        content: [{ 
          type: 'text', 
          text: JSON.stringify({ 
            error: `Erro ao gerar código: ${error instanceof Error ? error.message : 'Erro desconhecido'}` 
          }, null, 2) 
        }],
        isError: true
      };
    }
  }
);

// Ferramenta para buscar componentes por funcionalidade
server.registerTool(
  'search-components',
  {
    title: 'Buscar Componentes',
    description: 'Busca componentes por funcionalidade ou palavra-chave',
    inputSchema: {
      query: z.string().describe('Termo de busca')
    },
    outputSchema: {
      results: z.array(z.object({
        name: z.string(),
        description: z.string(),
        propsCount: z.number(),
        examplesCount: z.number(),
        sourceUrl: z.string().optional()
      }))
    }
  },
  async ({ query }: { query: string }) => {
    try {
      const results = await scraper.searchComponents(query);
      
      const formattedResults = results.map(comp => ({
        name: comp.name,
        description: comp.description,
        propsCount: comp.props.length,
        examplesCount: comp.examples.length,
        sourceUrl: comp.sourceUrl
      }));

      return {
        content: [{ type: 'text', text: JSON.stringify({ results: formattedResults }, null, 2) }],
        structuredContent: { results: formattedResults }
      };
    } catch (error) {
      return {
        content: [{ 
          type: 'text', 
          text: JSON.stringify({ 
            error: `Erro na busca: ${error instanceof Error ? error.message : 'Erro desconhecido'}` 
          }, null, 2) 
        }],
        isError: true
      };
    }
  }
);

// Ferramenta para obter exemplos de uso
server.registerTool(
  'get-component-examples',
  {
    title: 'Obter Exemplos do Componente',
    description: 'Obtém exemplos de uso de um componente específico',
    inputSchema: {
      componentName: z.string().describe('Nome do componente')
    },
    outputSchema: {
      examples: z.array(z.object({
        name: z.string(),
        description: z.string(),
        code: z.string()
      }))
    }
  },
  async ({ componentName }: { componentName: string }) => {
    try {
      const component = await scraper.getComponentInfo(componentName);

      if (!component) {
        const availableComponents = await scraper.listComponents();
        return {
          content: [{ 
            type: 'text', 
            text: JSON.stringify({ 
              error: `Componente '${componentName}' não encontrado. Componentes disponíveis: ${availableComponents.join(', ')}` 
            }, null, 2) 
          }],
          isError: true
        };
      }

      return {
        content: [{ type: 'text', text: JSON.stringify({ examples: component.examples }, null, 2) }],
        structuredContent: { examples: component.examples }
      };
    } catch (error) {
      return {
        content: [{ 
          type: 'text', 
          text: JSON.stringify({ 
            error: `Erro ao obter exemplos: ${error instanceof Error ? error.message : 'Erro desconhecido'}` 
          }, null, 2) 
        }],
        isError: true
      };
    }
  }
);

// Ferramenta para verificar status do Storybook
server.registerTool(
  'check-storybook-status',
  {
    title: 'Verificar Status do Storybook',
    description: 'Verifica se o Storybook está acessível e funcionando',
    inputSchema: {},
    outputSchema: {
      status: z.string(),
      url: z.string(),
      accessible: z.boolean(),
      componentsCount: z.number().optional(),
      error: z.string().optional()
    }
  },
  async () => {
    try {
      const stories = await scraper.getStoriesList();
      const components = await scraper.listComponents();
      
      return {
        content: [{ 
          type: 'text', 
          text: JSON.stringify({ 
            status: 'ok',
            url: STORYBOOK_CONFIG.baseUrl,
            accessible: true,
            componentsCount: components.length,
            storiesCount: stories.length
          }, null, 2) 
        }],
        structuredContent: { 
          status: 'ok',
          url: STORYBOOK_CONFIG.baseUrl,
          accessible: true,
          componentsCount: components.length
        }
      };
    } catch (error) {
      return {
        content: [{ 
          type: 'text', 
          text: JSON.stringify({ 
            status: 'error',
            url: STORYBOOK_CONFIG.baseUrl,
            accessible: false,
            error: error instanceof Error ? error.message : 'Erro desconhecido'
          }, null, 2) 
        }],
        structuredContent: { 
          status: 'error',
          url: STORYBOOK_CONFIG.baseUrl,
          accessible: false,
          error: error instanceof Error ? error.message : 'Erro desconhecido'
        }
      };
    }
  }
);

// Conectar via stdio para funcionar com Cursor
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('🚀 Storybook Design System MCP Server conectado via stdio');
}

main().catch(console.error);
export { server, scraper };
