import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';
import * as skillsCore from '../lib/skills-core.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '../');
const SUPERPOWERS_SKILLS_DIR = path.join(PROJECT_ROOT, 'skills');
const PERSONAL_SKILLS_DIR = path.join(os.homedir(), '.config/superpowers/skills');
const PROJECT_SKILLS_DIR = path.join(PROJECT_ROOT, '.gemini/skills');

const server = new Server(
  {
    name: "superpowers",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "list_skills",
        description: "List all available skills from the project, personal, and superpowers libraries.",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "load_skill",
        description: "Load and read the content of a specific skill. ALWAYS use this when a skill is relevant.",
        inputSchema: {
          type: "object",
          properties: {
            skill_name: {
              type: "string",
              description: "The name of the skill to load (e.g., 'superpowers:brainstorming')",
            },
          },
          required: ["skill_name"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "list_skills") {
    const projectSkills = skillsCore.findSkillsInDir(PROJECT_SKILLS_DIR, 'project', 3);
    const personalSkills = skillsCore.findSkillsInDir(PERSONAL_SKILLS_DIR, 'personal', 3);
    const superpowersSkills = skillsCore.findSkillsInDir(SUPERPOWERS_SKILLS_DIR, 'superpowers', 3);

    const allSkills = [...projectSkills, ...personalSkills, ...superpowersSkills];

    if (allSkills.length === 0) {
        return {
            content: [{ type: "text", text: "No skills found." }]
        };
    }

    let output = "Available skills:\n\n";
    for (const skill of allSkills) {
        let namespace;
        switch (skill.sourceType) {
            case 'project': namespace = 'project:'; break;
            case 'personal': namespace = ''; break;
            default: namespace = 'superpowers:';
        }
        const skillName = skill.name || path.basename(skill.path);
        output += `- ${namespace}${skillName}\n`;
        if (skill.description) {
            output += `  ${skill.description}\n`;
        }
    }
    
    return {
        content: [{ type: "text", text: output }]
    };
  }

  if (request.params.name === "load_skill") {
    const skillName = request.params.arguments.skill_name;
    
    let resolved = null;
    const forceProject = skillName.startsWith('project:');
    const actualSkillName = forceProject ? skillName.replace(/^project:/, '') : skillName;

    if (forceProject || !skillName.startsWith('superpowers:')) {
         const projectPath = path.join(PROJECT_SKILLS_DIR, actualSkillName);
         const projectSkillFile = path.join(projectPath, 'SKILL.md');
         if (fs.existsSync(projectSkillFile)) {
             resolved = {
                 skillFile: projectSkillFile,
                 sourceType: 'project',
                 skillPath: actualSkillName
             };
         }
    }

    if (!resolved && !forceProject) {
        resolved = skillsCore.resolveSkillPath(skillName, SUPERPOWERS_SKILLS_DIR, PERSONAL_SKILLS_DIR);
    }

    if (!resolved) {
        return {
            isError: true,
            content: [{ type: "text", text: `Error: Skill "${skillName}" not found.` }]
        };
    }

    const fullContent = fs.readFileSync(resolved.skillFile, 'utf8');
    const { name, description } = skillsCore.extractFrontmatter(resolved.skillFile);
    const content = skillsCore.stripFrontmatter(fullContent);
    const skillDirectory = path.dirname(resolved.skillFile);

    const skillHeader = `# ${name || skillName}
# ${description || ''}
# Supporting tools and docs are in ${skillDirectory}
# ============================================`;

    return {
        content: [{ type: "text", text: `${skillHeader}\n\n${content}` }]
    };
  }

  throw new Error("Tool not found");
});

const transport = new StdioServerTransport();
await server.connect(transport);
