# TaxiLedger Development Board (GitHub Projects v2 Setup Guide)

This document defines the exact Kanban board configuration for **TaxiLedger Development Board** and provides ready-to-run setup instructions.

> **Why manual or `gh` CLI activation is required:** During automated repository setup, the local Git Credential Manager OAuth token had `gist`, `repo`, and `workflow` scopes only (it did **not** include the GitHub `project` / `read:project` scope required by GitHub's Projects v2 GraphQL API).

---

## 1. Board Specification

- **Project Name:** `TaxiLedger Development Board`
- **Template:** Board (Kanban)
- **Linked Repository:** `HarryMofoka/TaxiLedger`

### Kanban Status Columns

| Order | Column Name | Meaning |
| :---: | :--- | :--- |
| 1 | **Backlog** | Tasks identified and documented, not yet ready to pull into active development. |
| 2 | **Ready** | Tasks with clear acceptance criteria and resolved dependencies ready to be started. |
| 3 | **In Progress** | Tasks actively being implemented on a feature branch. |
| 4 | **In Review** | Tasks with an open Pull Request awaiting review, CI checks, or testing. |
| 5 | **Done** | Tasks merged into `main` and verified. |

### Custom & Built-in Fields

| Field Name | Type | Options / Configuration |
| :--- | :--- | :--- |
| **Status** | Single select (built-in) | `Backlog`, `Ready`, `In Progress`, `In Review`, `Done` |
| **Priority** | Single select | `Critical`, `High`, `Medium`, `Low` |
| **Component** | Single select | `Smart Contract`, `Frontend`, `Backend`, `Integration`, `Wallet`, `Deployment`, `Documentation` |
| **Milestone** | Built-in | Automatically synced from repository Milestones 1–6 |
| **Assignees** | Built-in | Automatically synced from issue assignees |
| **Due Date** | Date | Optional target date (leave unset until hackathon schedule is confirmed) |

### Recommended Views

| View Name | Layout | Filter / Grouping |
| :--- | :--- | :--- |
| **All Tasks** | Table | All items, sorted by Milestone & Priority |
| **Development Board** | Board | Group by `Status` (`Backlog` -> `Ready` -> `In Progress` -> `In Review` -> `Done`) |
| **Smart Contract** | Table or Board | `label:"component: smart-contract"` |
| **Frontend** | Table or Board | `label:"component: frontend"` |
| **Bugs** | Table | `is:open label:"type: bug"` |
| **Hackathon Priorities** | Table or Board | `label:"priority: critical","priority: high"` |

---

## 2. Quick Setup via GitHub Web UI (Recommended — ~3 Minutes)

1. Open **https://github.com/HarryMofoka/TaxiLedger/projects**.
2. Click **Link a project** -> **New project** -> select **Board**.
3. Rename the project to **TaxiLedger Development Board**.
4. Configure the **Status** field columns in order:
   `Backlog`, `Ready`, `In Progress`, `In Review`, `Done`.
5. Click `+` (right side of table view) to add custom fields:
   - `Priority` (Single select: `Critical`, `High`, `Medium`, `Low`)
   - `Component` (Single select: `Smart Contract`, `Frontend`, `Backend`, `Integration`, `Wallet`, `Deployment`, `Documentation`)
   - `Due Date` (Date)
6. Add all open repository issues:
   - Click **+ Add item** -> **Add item from repository** -> select `HarryMofoka/TaxiLedger` -> select all issues -> **Add selected items**.
7. Create the 6 views listed in Section 1 using the `+ New view` tab button and apply the filters above.
8. Enable built-in Project Workflows (top-right `...` -> **Workflows**):
   - **Auto-add to project:** `repo:HarryMofoka/TaxiLedger is:issue is:open` -> Status `Backlog`
   - **Item closed:** Automatically move to `Done`
   - **Pull request merged:** Automatically move to `Done`

---

## 3. Automated Setup via GitHub CLI (`gh`)

If you install [GitHub CLI](https://cli.github.com/) (`winget install --id GitHub.cli`), you can authenticate with the `project` scope and create + populate the board directly from PowerShell:

```powershell
# 1. Authenticate with repo + project scopes
gh auth login -s repo,project,read:project

# 2. Create the project and capture its number
$project = gh project create --owner HarryMofoka --title "TaxiLedger Development Board" --format json | ConvertFrom-Json
$num = $project.number

# 3. Link project to the TaxiLedger repository
gh project link $num --owner HarryMofoka --repo TaxiLedger

# 4. Add custom fields
gh project field-create $num --owner HarryMofoka --name "Priority" --data-type "SINGLE_SELECT" --single-select-options "Critical,High,Medium,Low"
gh project field-create $num --owner HarryMofoka --name "Component" --data-type "SINGLE_SELECT" --single-select-options "Smart Contract,Frontend,Backend,Integration,Wallet,Deployment,Documentation"
gh project field-create $num --owner HarryMofoka --name "Due Date" --data-type "DATE"

# 5. Add every existing issue from HarryMofoka/TaxiLedger to the board
$issues = gh issue list --repo HarryMofoka/TaxiLedger --state open --limit 100 --json url | ConvertFrom-Json
foreach ($issue in $issues) {
  gh project item-add $num --owner HarryMofoka --url $issue.url
}
```

Then open the project in GitHub to rename the Status columns (`Backlog`, `Ready`, `In Progress`, `In Review`, `Done`) and save the 6 filtered views listed in Section 1.
