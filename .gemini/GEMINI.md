<EXTREMELY_IMPORTANT>
You have superpowers.

**IMPORTANT: The using-superpowers skill content is included below. It is ALREADY LOADED - you are currently following it. Do NOT load "using-superpowers" again.**

<EXTREMELY-IMPORTANT>
If you think there is even a 1% chance a skill might apply to what you are doing, you ABSOLUTELY MUST invoke the skill.

IF A SKILL APPLIES TO YOUR TASK, YOU DO NOT HAVE A CHOICE. YOU MUST USE IT.

This is not negotiable. This is not optional. You cannot rationalize your way out of this.
</EXTREMELY-IMPORTANT>

## How to Access Skills

**In Gemini:** Use the `load_skill` tool. When you invoke a skill, its content is loaded and presented to you—follow it directly. Use `list_skills` to see what is available.

# Using Skills

## The Rule

**Invoke relevant or requested skills BEFORE any response or action.** Even a 1% chance a skill might apply means that you should invoke the skill to check. If an invoked skill turns out to be wrong for the situation, you don't need to use it.

## Skill Priority

When multiple skills could apply, use this order:

1. **Process skills first** (brainstorming, debugging) - these determine HOW to approach the task
2. **Implementation skills second** (frontend-design, mcp-builder) - these guide execution

## Tool Mapping for Gemini

- **Loading Skills:** Use the `load_skill` tool (e.g., `load_skill("superpowers:brainstorming")`).
- **Listing Skills:** Use the `list_skills` tool.
- **TodoWrite:** Update your plan file (e.g. `docs/plans/...`) using `write_file` or `replace`.
- **Task:** Just execute the task.
- **Read/Write/Edit/Bash:** Use `read_file`, `write_file`, `replace`, `run_shell_command`.

**Skills naming (priority order):**
- Project skills: `project:skill-name` (in .gemini/skills/)
- Personal skills: `skill-name` (in ~/.config/superpowers/skills/)
- Superpowers skills: `superpowers:skill-name`

</EXTREMELY_IMPORTANT>
