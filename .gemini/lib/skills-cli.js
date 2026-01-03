import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as skillsCore from '../../lib/skills-core.js';
import os from 'os';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Configuration
const PROJECT_ROOT = path.resolve(__dirname, '../../');
const SUPERPOWERS_SKILLS_DIR = path.join(PROJECT_ROOT, 'skills');
// Assuming user might have personal skills in ~/.config/superpowers/skills or similar, 
// matching OpenCode's ~/.config/opencode/skills convention but for general use.
const PERSONAL_SKILLS_DIR = path.join(os.homedir(), '.config/superpowers/skills');
const PROJECT_SKILLS_DIR = path.join(PROJECT_ROOT, '.gemini/skills'); // Project specific skills for Gemini? Or just .skills? 
// Let's check for .skills or similar in root. 
// OpenCode uses .opencode/skills. We can check .gemini/skills.

async function main() {
    const args = process.argv.slice(2);
    const command = args[0];

    if (!command) {
        console.error('Usage: node skills-cli.js <command> [args]');
        console.error('Commands: bootstrap, list, load <skill_name>');
        process.exit(1);
    }

    switch (command) {
        case 'bootstrap':
            await bootstrap();
            break;
        case 'list':
            await listSkills();
            break;
        case 'load':
            const skillName = args[1];
            if (!skillName) {
                console.error('Error: Please provide a skill name.');
                process.exit(1);
            }
            await loadSkill(skillName);
            break;
        default:
            console.error(`Unknown command: ${command}`);
            process.exit(1);
    }
}

async function bootstrap() {
    const usingSuperpowersPath = skillsCore.resolveSkillPath('using-superpowers', SUPERPOWERS_SKILLS_DIR, PERSONAL_SKILLS_DIR);
    
    if (!usingSuperpowersPath) {
        console.error('Error: Could not find "using-superpowers" skill.');
        process.exit(1);
    }

    const fullContent = fs.readFileSync(usingSuperpowersPath.skillFile, 'utf8');
    const content = skillsCore.stripFrontmatter(fullContent);

    const toolMapping = `**Tool Mapping for Gemini:**
- Use \`run_shell_command\` to run the skills CLI:
  - To list skills: \`node .gemini/lib/skills-cli.js list\`
  - To load a skill: \`node .gemini/lib/skills-cli.js load <skill_name>\`
- When the plan calls for specific tools, map them to your available tools:
  - \`TodoWrite\` → Update your plan file (e.g. \`docs/plans/...\`) using \`write_file\` or \`replace\`.
  - \`Task\` → Just execute the task.
  - \`Skill\` → \`node .gemini/lib/skills-cli.js load <skill_name>\`.
  - \`Read\`, \`Write\`, \`Edit\`, \`Bash\` → Use \`read_file\`, \`write_file\`, \`replace\`, \`run_shell_command\`.

**Skills naming (priority order):**
- Project skills: \`project:skill-name\` (in .gemini/skills/)
- Personal skills: \`skill-name\` (in ~/.config/superpowers/skills/)
- Superpowers skills: \`superpowers:skill-name\`
`;

    console.log(`<EXTREMELY_IMPORTANT>
You have superpowers.

**IMPORTANT: The using-superpowers skill content is included below. It is ALREADY LOADED - you are currently following it. Do NOT load "using-superpowers" again.**

${content}

${toolMapping}
</EXTREMELY_IMPORTANT>`);
}

async function listSkills() {
    const projectSkills = skillsCore.findSkillsInDir(PROJECT_SKILLS_DIR, 'project', 3);
    const personalSkills = skillsCore.findSkillsInDir(PERSONAL_SKILLS_DIR, 'personal', 3);
    const superpowersSkills = skillsCore.findSkillsInDir(SUPERPOWERS_SKILLS_DIR, 'superpowers', 3);

    const allSkills = [...projectSkills, ...personalSkills, ...superpowersSkills];

    if (allSkills.length === 0) {
        console.log('No skills found.');
        return;
    }

    console.log('Available skills:\n');
    for (const skill of allSkills) {
        let namespace;
        switch (skill.sourceType) {
            case 'project': namespace = 'project:'; break;
            case 'personal': namespace = ''; break; // Implicit
            default: namespace = 'superpowers:';
        }
        const skillName = skill.name || path.basename(skill.path);
        // Clean up name if it duplicates namespace or whatever
        
        console.log(`- ${namespace}${skillName}`);
        if (skill.description) {
            console.log(`  ${skill.description}`);
        }
    }
}

async function loadSkill(skillName) {
    // Basic logic to handle project: prefix if we implemented it fully, 
    // but resolveSkillPath in core might need adjustment or we handle it here.
    // skills-core.resolveSkillPath checks personal and superpowers. 
    // It doesn't seem to check "project" dir passed in dynamically, it takes fixed dirs.
    // So we need to handle project skills manually if we want them.
    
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
        console.error(`Error: Skill "${skillName}" not found.`);
        process.exit(1);
    }

    const fullContent = fs.readFileSync(resolved.skillFile, 'utf8');
    const { name, description } = skillsCore.extractFrontmatter(resolved.skillFile);
    const content = skillsCore.stripFrontmatter(fullContent);
    const skillDirectory = path.dirname(resolved.skillFile);

    const skillHeader = `# ${name || skillName}
# ${description || ''}
# Supporting tools and docs are in ${skillDirectory}
# ============================================`;

    console.log(`Loading skill: ${name || skillName}\n`);
    console.log(skillHeader);
    console.log(content);
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
