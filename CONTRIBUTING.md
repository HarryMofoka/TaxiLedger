# Contributing to TaxiLedger

Thank you for contributing to **TaxiLedger**! This guide defines the repository workflow, branching conventions, commit standards, testing expectations, and issue tracking rules so every contribution keeps the project clean, secure, and deployable.

---

## 1. Getting Started

### Clone the Repository

```bash
git clone https://github.com/HarryMofoka/TaxiLedger.git
cd TaxiLedger
```

### Install Dependencies

```bash
npm ci
```

### Configure Local Environment (Optional for Local Tests, Required for Fuji)

```bash
# macOS / Linux
cp .env.example .env

# Windows
copy .env.example .env
```

Never commit `.env`, private keys, or wallet seed phrases. Only use a dedicated test wallet with no real funds for Avalanche Fuji (`chainId: 43113`).

---

## 2. Branching Strategy

TaxiLedger uses a **simplified feature-branch workflow**:

- **`main`** is the only permanent branch.
  - Contains stable, tested, working code.
  - Must remain deployable at all times.
  - No unfinished or experimental features.
  - Changes should enter via Pull Requests.
- Do **not** create a permanent `develop` branch.
- Create short-lived branches only when work on a task begins, and delete them after merging.

### Branch Naming Conventions

| Prefix | Use Case | Examples |
| :--- | :--- | :--- |
| `feat/` | New features | `feat/smart-contract`, `feat/operator-registration`, `feat/contribution-recording`, `feat/receipt-verification`, `feat/wallet-integration`, `feat/landing-page` |
| `fix/` | Bug fixes | `fix/wallet-connection`, `fix/contract-validation` |
| `docs/` | Documentation updates | `docs/readme-update`, `docs/deployment-guide` |
| `refactor/` | Code restructuring without behaviour change | `refactor/contract-architecture` |
| `test/` | Adding or updating tests | `test/contribution-contract` |
| `style/` | UI styling and layout refinements | `style/landing-page` |

### Standard 10-Step Branch Workflow

1. Pull the latest `main`:
   ```bash
   git checkout main
   git pull origin main
   ```
2. Create a focused feature branch:
   ```bash
   git checkout -b feat/operator-registration
   ```
3. Develop the feature in small, logical increments.
4. Run relevant compilation and tests locally.
5. Commit changes using Conventional Commits.
6. Push your branch to `origin`:
   ```bash
   git push -u origin feat/operator-registration
   ```
7. Open a Pull Request targeting `main` and fill out the PR template completely.
8. Complete code review and verify all CI checks pass.
9. Merge into `main`.
10. Delete the temporary branch locally and remotely:
    ```bash
    git branch -d feat/operator-registration
    git push origin --delete feat/operator-registration
    ```

---

## 3. Working on Issues

All features, bugs, technical improvements, smart contract issues, and documentation tasks are tracked in **GitHub Issues**.

- Before starting work, pick an existing issue (or open one using the appropriate template under `.github/ISSUE_TEMPLATE/`).
- Confirm acceptance criteria and check for any dependent issues.
- Move the issue to **In Progress** on the TaxiLedger Development Board (and update status labels if applicable).
- Always reference the issue in your Pull Request using GitHub auto-closing syntax when the PR resolves it:
  ```markdown
  Closes #12
  ```

---

## 4. Commit Conventions

TaxiLedger follows **[Conventional Commits](https://www.conventionalcommits.org/)**:

```text
<type>(<optional scope>): <concise imperative summary>
```

### Allowed Types
- `feat` — New user-facing or contract capability
- `fix` — Bug fix
- `docs` — Documentation changes
- `test` — Adding or updating tests
- `refactor` — Code restructuring without changing behaviour
- `style` — UI styling, layout, or formatting changes
- `chore` / `ci` — Tooling, workflow, or repository maintenance

### Examples
- `feat: add operator registration`
- `feat: implement contribution recording`
- `feat: add payment verification`
- `fix: handle failed wallet transactions`
- `docs: update deployment instructions`
- `test: add contribution contract tests`
- `refactor: improve contract architecture`
- `style: improve landing page responsiveness`

Keep commits small, atomic, and focused on a single logical change.

---

## 5. Running Tests & Quality Checks

Before opening or updating a Pull Request, run:

```bash
# Compile Solidity contracts
npm run compile

# Run automated smart contract tests
npm test
```

Once `frontend/` is added, also run TypeScript checks, linting, and production build inside `frontend/` before pushing.

---

## 6. Opening a Pull Request

- Keep Pull Requests **small and focused** on one issue or logical slice.
- Use the repository's [Pull Request Template](.github/pull_request_template.md).
- Link the related issue (`Closes #<number>`).
- Clearly document smart contract changes, deployment implications, and security considerations.
- Ensure every item in the PR checklist is satisfied and all GitHub Actions checks (`CI`, `PR Validation`, `Security Checks`) pass.

---

## 7. Reporting Bugs & Security Issues

- For general defects, use the **Bug Report** issue template.
- For Solidity logic, validation, or access control issues, use the **Smart Contract Issue** template.
- Never include private keys, `.env` contents, or wallet seed phrases in issues, PRs, or screenshots.
- If you discover a sensitive security vulnerability, flag it with the `security` label (or contact `@HarryMofoka` directly before public disclosure).
