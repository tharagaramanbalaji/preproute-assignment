# CI Regression Gating for RAG Evaluation

Set up a Continuous Integration (CI) pipeline using GitHub Actions that automatically runs your Ragas evaluation script on every pull request, gating merges if RAG quality (Faithfulness or Answer Relevancy) drops below defined thresholds.

## Why This Is Useful
1. **Guarantees Quality Control**: Prevents bad prompt updates, embedding changes, or index adjustments from being merged if they degrade answer quality.
2. **Automates Testing**: Removes the need to manually execute evaluation scripts locally before pushing changes.
3. **Track Accuracy Over Time**: Creates an automated audit trail of evaluation scores on every Pull Request, showing exact changes in Faithfulness and Answer Relevancy.

---

## User Review Required

> [!IMPORTANT]
> **API Key Secrets Requirement**:
> Running this evaluation in GitHub Actions requires calling external Google Gemini APIs. You must set up `GEMINI_API_KEY` (and `COHERE_API_KEY` if re-ranking is active) as **Repository Secrets** in your GitHub repository settings (`Settings` -> `Secrets and variables` -> `Actions` -> `New repository secret`).
> If these secrets are missing in GitHub, the CI pipeline run will fail.

---

## Open Questions

> [!NOTE]
> **Evaluation Dataset Size**:
> Evaluating all 150 questions in the dataset takes approximately 10 to 15 minutes due to API rate limits (15 RPM free tier) and backoff wait times. 
> * **Option A (Recommended)**: Run a fast verification set (e.g. `--limit 10` or a custom `ci_dataset.json` containing 10 key benchmark questions) on every PR to keep build times under 2 minutes.
> * **Option B**: Run the full 150-question evaluation suite on every PR (takes ~15 minutes).
>
> Please let me know your preference in your feedback.

---

## Proposed Changes

### CI/CD Workflow Component

#### [NEW] [ragas_evaluation.yml](file:///c:/Users/Admin/Desktop/Serious-AI-Projects/enterprise-rag/.github/workflows/ragas_evaluation.yml)
Creates a GitHub Actions workflow that:
1. Triggers on any `pull_request` or `push` to `main`.
2. Starts the backend FastAPI server (`api_server.py`) in the background.
3. Waits for the port `8000` to be healthy.
4. Executes the evaluation script `evaluate_faithfulness.py`.

### Evaluation Script Component

#### [MODIFY] [evaluate_faithfulness.py](file:///c:/Users/Admin/Desktop/Serious-AI-Projects/enterprise-rag/scripts/evaluate_faithfulness.py)
Update the evaluation script to:
1. Accept `--fail-threshold-faithfulness` (default `0.80`) and `--fail-threshold-relevancy` (default `0.75`).
2. Exit with status code `1` (which fails the CI build) if the mean score of either metric falls below these thresholds.
3. Exit with status code `0` if all criteria are satisfied.

---

## Verification Plan

### Automated Tests
* We will run the modified script locally with artificially high thresholds (e.g. `--fail-threshold-faithfulness 0.99`) to verify it exits with status code `1` on failure, and run it with lower thresholds to verify it exits with status code `0` on success.
* We will use local syntax checks on the GitHub Action YAML schema to ensure there are no parser errors.

### Manual Verification
* Once approved and implemented, you can push the commits to GitHub and create a Pull Request to see the runner spawn, execute, and pass/fail based on the quality threshold.
