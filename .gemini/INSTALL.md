# Superpowers for Gemini

This directory contains the necessary components to use Superpowers with Gemini.

## Setup

To enable Superpowers in your current Gemini session, run the following command to bootstrap the "using-superpowers" skill:

```bash
node .gemini/lib/skills-cli.js bootstrap
```

This will output the core instructions. Read and follow them.

## Usage

Once bootstrapped, you (the agent) will have instructions on how to use skills.

- **List Skills:**
  ```bash
  node .gemini/lib/skills-cli.js list
  ```

- **Load a Skill:**
  ```bash
  node .gemini/lib/skills-cli.js load <skill-name>
  ```

## Customization

- **Project Skills:** Place project-specific skills in `.gemini/skills/`.
- **Personal Skills:** Place global skills in `~/.config/superpowers/skills/`.
