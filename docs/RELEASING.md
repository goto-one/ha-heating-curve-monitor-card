# Releases

1. Update `VERSION` in `src/constants.js`, the README version and manual installation URL, the changelog and `docs/RELEASE_NOTES.md`. Update version-specific documentation as necessary.
2. Run `python tools/build.py`, `python tools/build.py --check`, `python tools/check_release.py vX.Y.Z` (replace `vX.Y.Z` with the intended new release tag), and the tests in [tests/README.md](../tests/README.md).
3. Commit both the source changes and the generated root JavaScript asset. Push to `main`. Verify the Tests and HACS Validation workflows pass without ignored checks.
4. From the clean, synchronized local `main` branch, push a new version tag, replacing `vX.Y.Z` with the new release version:

   ```sh
   git push origin HEAD:refs/tags/vX.Y.Z
   ```

5. The release workflow checks the tagged source and generated asset, version consistency, engine tests and browser tests before publishing the GitHub release. The asset is named `ha-heating-curve-monitor-card.js`. No manual upload is needed after a successful run.
6. Check the release and its asset on GitHub, then test the HACS update on a real Home Assistant instance.

Never move or overwrite an existing published tag. Fix any issues in a subsequent version. Publishing a new release does not require opening another HACS default-catalog pull request.
