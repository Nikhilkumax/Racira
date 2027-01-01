export const editingGuides = {
  writing: `Choose a tool for the job your draft needs

## Decide what you need to hand over

A paste-ready description, a reference list, and a set of meeting minutes call for different checks. Start with the thing another person will receive. A submission slot might need a word total. A reviewer might need to see which sentence changed. Someone who missed a meeting might need a short list of decisions and owners. Each of those questions points to a different section of the Writing catalog and gives you a straightforward way to judge the result.

Search the catalog by action or by the name of a tool you already use. Try “character” when dealing with a field limit, “citation” when the destination asks for a source, and “outline” when rearranging a draft. Search looks at tool names and descriptions. If a broad term gives several matches, open the descriptions and look for the specific operation you need, such as counting repeated phrases or formatting a journal reference. Clear the search to see the complete catalog again.

## Run a small piece through first

A useful first pass is a sample you can check by hand. For a community announcement, put the headline into Headline Analyzer and inspect how its rubric treats length and numbers. Paste the announcement body into Reading Time Estimator if someone will read it aloud. If you have two versions, compare the original and revised wording with Document Diff Viewer to check that a shorter version still gives the correct meeting time and location. Keep the final announcement in the place where it will be published.

For a citation, start with one source whose details you know. Enter its author, title and year, select your required style, and check the punctuation and locator against the instructions from the person reading it. Add more sources once the small example behaves as expected. The formatter uses the details you provide. A plausible-looking result can still contain a misspelled name or the wrong year from your notes.

## Give different passes different jobs

Work on the draft in an order that makes changes easy to review. Structural changes such as combining two sections come before checking word limits. Proofreading after those edits helps you catch punctuation that moved when a sentence was split. Keep a copy of the version you measured or proofread when feedback or a submission depends on that version. Otherwise a useful count can become hard to reproduce later.

Read the guide on each tool page for its input rules, supported outputs and example. Dictionary and pattern-based checks give you specific places to inspect. Estimates such as reading pace depend on the assumptions you choose. A formatting tool may reproduce the fields you entered even when some supplied details are incomplete. Use the results to direct your next edit, then read the passage in context to decide what to keep.

## Keep the deliverable where you can find it

The guide on each tool page describes its storage behavior. Some drafting or source-list tools can restore earlier work from the same browser profile. Other tools keep values in the current tab. When an output matters, use the available copy or download control, then open the saved version in the app or workflow that will use it. Verify that the copy contains the fields you intended to share. The same browser profile may be accessible to somebody else on a shared machine. Clear locally saved material after saving a separate copy if that matters to your work.
`,
  "text-editing-and-drafting": `Build a draft you can revise and hand off

## Pick a starting surface

Choose a surface based on how much structure you already know. The Distraction-Free Writing Editor suits continuous prose when the sentences are the work. The Outline Builder helps when you can name the sections before writing them. Give each line one item and indent supporting points underneath it. A numbered outline makes relationships easy to discuss in a planning note, while the Markdown version is useful if the next stage will happen in a text repository.

If you start from a document with Markdown headings, open it in Markdown Editor and check the heading outline. You can spot a misplaced section by reading the indent before reading the text. Markdown preview shows links and images as labels, while copying the source keeps their original syntax. For a document where you want to apply selected text styles or change a line into a heading, Rich Text Editor gives you a toolbar and an HTML export. Check the output in its destination, since the receiving editor may style those tags differently.

## Make the session measurable

Use Writing Sprint Timer for a bounded stretch of work. The count at the start is the baseline. If you start with an existing paragraph, only the increase over the baseline contributes to the sprint figure. Cuts can reduce that increase. Pause when you want to stop counting time and choose Resume to continue the same session. Use a fresh sprint when you want a new baseline for a different passage.

Writing Goal Tracker serves a different question. It compares the full draft in the box with a target you set. A manuscript carried over from yesterday contributes to the current count, so start with the text that represents the goal you intend to measure. The history records a daily peak, which can differ from the draft after a cut. Both tools can save their draft text in the browser. Download or copy what you need before clearing site data or working from a different device.

## Review revisions in comparable versions

Save the baseline before making substantial changes. Bring the original and the revised passage into Document Diff Viewer and keep their scope comparable. Including the title in one field and leaving it out of the other adds a change unrelated to the sentences you wanted to inspect. Read whole-line changes first when paragraphs moved. Use the word view when the key question is whether a name, deadline or qualification changed inside a sentence.

Whitespace can affect a line comparison. If a paragraph was broken into multiple lines during an export, check the word view before treating the change count as a record of rewritten prose. Keep the patch if another reviewer needs the old context. It can include deleted material, so check what the patch reveals before sending it outside the people who already have both drafts.

## Prepare the handoff

For a manuscript submission, run the typographic pass after you finish substantive edits. Manuscript Formatter can change quote styles and standardize the scene-break marker. Its counts depend on the headings and markers present in the pasted text. Review its changes before moving the result into the document where you will set fonts, page layout and numbering. A request for a Word document still needs a document editor. Keep the unformatted original with the prepared version if exact punctuation matters in quoted passages or dialogue.
`,
  "grammar-and-style": `Edit a passage with a reason for each change

## Choose the smallest review that answers the question

Look at the kind of friction in the passage before running a check. If a reader keeps losing the actor, review the sentences with Passive Voice Detector. If a repeated term stands out across a page, Overused Word Finder gives you counts and shows close repeats. If you suspect a description leans on a stock expression, Cliché Detector looks for matching phrases from its list. These views give you different evidence about the same passage and are easiest to use when you decide what you are asking first.

Passive wording sometimes puts the most relevant subject first. In an inspection note, the door may belong at the front of the sentence even when a technician performed the action. Read the subject and surrounding paragraph before promoting the technician to that position. Treat the patterns as candidates. A match can flag an intentional choice and a sentence outside the recognized forms can still feel indirect.

## Read repetition in context

Start with a representative section and look at whether the repeated term identifies the subject. In instructions for a shared library, the term “library card” keeps people oriented. Replacing it with a different description each time can make readers wonder whether two objects are involved. A repeated adjective that adds little meaning is a better candidate. Change a few instances, then read the paragraph aloud or scan its nearby-repeat list again.

Redundancy Finder and Wordy Phrase Simplifier cover different passes. The redundancy list points you to overlapping meanings in particular phrases. The simplifier applies listed substitutions to produce an edited copy. Review the original and the replacement when qualifiers matter. A phrase that adds caution about a deadline or an expectation may need to stay even if the simplified version is shorter. Keep editing in your source document when a row calls for a judgment rather than the listed replacement.

## Use readability to compare a revision

Readability Grade Scorer reports several formulas over the same English passage. Use a sample long enough to contain the kind of sentences your reader will actually encounter. A list of captions and a body paragraph serve different jobs, and mixing them can make a shift in the result hard to interpret. A practical comparison is the same set of paragraphs before and after dividing a long explanation into stages.

Look at the average sentence length and syllable assumptions alongside the grade. Splitting sentences can lower one formula's result even when the amount of background knowledge needed stays the same. Specialized names and abbreviations can affect the estimates too. Text containing non-Latin letters is flagged as unsupported by the scorer. Text in another language written in Latin letters also falls outside the intended English calibration, even if the panel can produce numbers from it.

## Keep an editorial record

When asking another editor to review changes, send them a small selection and explain what you changed. “I separated the instructions from the explanation” is more actionable than a score alone. Spot check a sentence near each edit to catch a lost transition or a pronoun that no longer has a clear reference. If you export a finding list, remember that the report may reproduce snippets from the draft. Share only the version and context needed to discuss the decision.
`,
  "spelling-and-proofreading": `Proofread after the wording and structure settle

## Prepare the passage and its exceptions

Proofreading works best on a reasonably stable copy. Paste the exact section you expect to send, including headings and any lines that came through a different editor. A name spelled correctly in narrative text can still be mistyped in a table caption or heading. If you pasted Markdown or identifiers with punctuation, expect some rules to treat that material differently from ordinary prose. Start with text where you understand which terms must retain their spelling.

Spell Checker uses a US English dictionary, so a legitimate spelling from another convention may appear among unknown words. Review the proper names, product names and terms of art before applying a suggestion. You can add words to accept for a particular session. Keep that list selective. Accepting a frequent typing error can make it harder to notice the next time you paste a related document. A report from a clean dictionary pass remains a snapshot of the version you reviewed.

## Check words the dictionary already knows

Homophone Confusion Detector uses documented patterns around similar-sounding terms. Read the context before accepting a suggestion. For example, a subject followed by “going” in a conversational sentence can be a clue that a contraction is intended. A possessive before an ordinary noun has a different job. Both spellings can be in a dictionary, which is why you may get a useful finding here after the spell checker has nothing to say.

Apostrophe Error Finder focuses on forms it recognizes. Read a missing-contraction finding in the sentence and look separately at mixed straight and curly apostrophes. A consistent typography decision can matter in a long manuscript without changing the meaning of the words. Treat possessive suggestions carefully around family names, dates, and quoted wording. A proofread of a source quotation should preserve the spelling you intended to quote unless you have a publication rule for making an editorial change.

## Read mechanical flags as a second pass

Punctuation Checker can bring attention to spaces around marks, unmatched punctuation and some style conventions. Inspect the beginning and end of a paragraph around a flagged quote. A closing mark may be on another line, or a dialogue convention may deliberately leave it to a later paragraph. Fix a space that was introduced during a paste when it has no editorial purpose. Read style-only flags with the conventions of your publication in mind.

Capitalization Checker can help find an overlooked lowercase sentence start after a rewrite. It uses specific rules and exceptions for abbreviations, familiar acronyms and brands. A brand with an unusual capital belongs in the form required by the publication, even if it appears in a style finding. When you change a title or heading after checking it, scan the replacement text with the same capitalization convention before delivery.

## Verify the corrections in the final copy

Make the changes in the document you actually plan to share. Then rerun a short excerpt around an edit if you changed several adjacent words. A removed apostrophe or a corrected capital may lead you to adjust a surrounding sentence, which creates another place to reread. When sending a proofreader a report, check whether its snippets contain internal names or other information that reviewer does not need. The most useful handoff identifies the passage, the convention you followed and the few uncertain cases that merit another pair of eyes.
`,
};
