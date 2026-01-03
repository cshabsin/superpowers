# Superpowers for Gemini

Superpowers provides a set of skills and workflows for Gemini agents, implemented as a Gemini CLI extension.

## Installation

You can install this extension directly from the source code.

1.  Navigate to the root of the `superpowers` repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Install the extension using the Gemini CLI:
    ```bash
    gemini extensions install .
    ```

## Usage

Once installed, the extension provides:

1.  **Automatic Context**: The "using-superpowers" skill is automatically loaded into your context via `GEMINI.md`.
2.  **Tools**:
    - `list_skills`: Lists all available skills.
    - `load_skill`: Loads the content of a specific skill.

## Directory Structure

- `.gemini/server.js`: The MCP server implementing the skills logic.
- `.gemini/GEMINI.md`: The context file injected into Gemini sessions.
- `gemini-extension.json`: The extension manifest.
- `skills/`: The core Superpowers skills library.

## Customization

- **Project Skills:** Place project-specific skills in `.gemini/skills/`.
- **Personal Skills:** Place global skills in `~/.config/superpowers/skills/`.