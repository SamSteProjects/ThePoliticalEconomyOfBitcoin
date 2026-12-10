# The Political Economy of Bitcoin

First public working edition, v1.0.0. An AI-assisted, independently published working monograph awaiting external academic review. The full Quarto book lives in `book/`, including the literature, limitations, authorship disclosure, replay notes, economic laboratories and previous edition record.

## Preview and validation

Run `quarto render book` with Quarto 1.11.9 for HTML, PDF and EPUB. The local output is under `book/_book/`. Run `python -B scripts/check_rc_site.py book/_book` to check relative links and edition downloads under the repository's GitHub Pages path. The GitHub Actions workflow validates a clean build, confirms EPUB structure and fingerprints the downloadable formats.

Use `quarto preview book` when checking search and laboratories. The browser displays five educational exercises and compares archived outputs from the two research implementations. To rerun or change a simulation, use the Python model in the replication download with its versioned settings. The historical-panel methods download documents separately authorized access and the original transformations.

## Citation, corrections and rights

Use [the citation metadata](CITATION.cff) for this edition. [Report corrections](https://github.com/SamSteProjects/ThePoliticalEconomyOfBitcoin/issues/new?template=correction.yml) and include the edition, chapter or section, supporting evidence and affected calculation or statement. Reviewed corrections will be recorded with the affected edition and any superseding release.

The author approved public distribution of this edition. This publication grants no new reuse license for original text or companion content. [Third-party software and font notices](book/third-party-notices.txt) link the preserved upstream terms. Original underlying observations retain any provider terms and access conditions documented in the book. The private research archive is held separately.

The deploy path is the repository-specific Pages site designated in the Quarto configuration. The public site serves the locally verified Quarto output on the gh-pages branch. The source workflow remains available for standalone build validation.
