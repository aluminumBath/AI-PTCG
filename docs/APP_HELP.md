# About, Help, Guides and commit history

## Open the interface

Select About & Help in the sidebar. About, Help, Changelog, Feedback and Guides share one dialog. Feedback opens this repository’s GitHub issue form for review and submission.

## Interactive guides

Choose one of the three workflows, read the current step, and use Next step, Back, Finish guide or Restart. Steps reference existing controls and leave consequential actions to the user. Close or leave the panel to perform a step, then reopen Guides to continue.

Guide state is saved in sessionStorage for the current browser tab.

## How the changelog is produced

From `frontend/`, run `npm run dev` or `npm run build`; the pre-script generates `src/generated/changelog.json`. Run `npm run test:changelog` for fixture tests.

The asset contains the newest 30 available repository commits (fewer for a younger or shallow repository), with commit subject, date and SHA. The generator excludes author identities, email addresses and commit bodies. It never requests GitHub credentials or makes a runtime API call. Subjects render as text, not HTML or rich-text markup.

`sourceRevision` is labelled **History through** in the UI. It is a history boundary, not a claim that the newest upstream commit is deployed. Source archives or installations without Git use the checked-in snapshot and show that status. Shallow history is explicitly limited. Refresh from a full checkout when a longer history is required, review the generated subjects, and commit a refreshed snapshot before distributing source archives.

## Validation

Validate the generator on a real checkout and on a source archive. Check tab navigation, close/reopen guide restoration, empty history, long commit subjects, feedback routing and current revision labels. Test responsive/keyboard behavior on web; compile and run native projects in their actual Unity, Xcode or .NET/Avalonia environment before release. Static checks do not establish native compilation, VR input or installed app behavior.
