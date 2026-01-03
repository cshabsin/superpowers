# Superpowers for Gemini

Superpowers provides a set of skills and workflows for Gemini agents.

## Installation

1. Ensure you have the `.gemini` directory and its contents in your project root.
2. In your initial prompt or system instructions, include the following command to bootstrap the skills:

   ```bash
   node .gemini/lib/skills-cli.js bootstrap
   ```

   The output of this command contains the core "using-superpowers" skill and instructions on how to access other skills.

## Usage

Once bootstrapped, the agent will follow the instructions to:
- List available skills using `node .gemini/lib/skills-cli.js list`.
- Load specific skills using `node .gemini/lib/skills-cli.js load <skill-name>`.

## Directory Structure

- `.gemini/lib/skills-cli.js`: The CLI tool for managing skills.
- `.gemini/skills/`: Directory for project-specific skills.
- `skills/`: The core Superpowers skills library.

## Tool Mapping

The bootstrap process automatically informs the agent how to map Superpowers tools (like `TodoWrite`, `Skill`) to Gemini's native tools (`write_file`, `run_shell_command`).
