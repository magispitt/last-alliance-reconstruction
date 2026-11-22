# Import the complete cumulative research checkpoint

The full archival ZIP **is not yet in this GitHub repository**. This is a transfer limitation of the current GitHub connector, not a missing historical research result.

**Exact existing local artifact:** `Last_Alliance_Step4D_GitHub_Hourly_Automation_Planning_CUMULATIVE.zip`. This ZIP contains `historical_research/Last_Alliance_Step4D_Round_D_Operational_Integration_CUMULATIVE.zip` and recursively all earlier research checkpoints.

SHA-256 of outer cumulative ZIP: `3963cb07d8e9f730dd747c941743c753ee35804345e09c2a24e5bebbfab52ffa`.
SHA-256 of inner Step4D ZIP: `b0f8fa0f95e4dfeb619fb47835aab23632ee1f486fef08e21b6ed4bea8c38a38`.

## Upload with Git on your computer
1. Download the cumulative ZIP from the ChatGPT thread and keep it somewhere private.
2. Clone your private repository with Git on your computer.
3. Copy the downloaded ZIP to a local `checkpoints/` directory. The ZIP is ~36 MB; GitHub's web upload limit can be lower, so prefer `git add` + `git commit` + `git push`.
4. As a temporary import, commit it once (do not create a fresh nested ZIP in every hourly research run). Later extract the scripts and CSV tables to a structured, incremental dataset and remove the binary from working changes as appropriate.
5. Mark `research/state.json` `full_archive_imported=true` only after a verified repository commit contains the archive and its checksum matches.

Do **not** upload third-party copyrighted PDFs or restricted books to a public repo; keep private visibility and review any onward redistribution.

If a later execution environment has direct access to the archive and Git, it can perform steps 2–4. Do not falsely claim a ZIP is uploaded just because its name or checksum appears in these instructions.
