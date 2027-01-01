export const publishingGuides = {
  "content-and-marketing-copy": `Keep the promise consistent across channels

## Write the facts before adapting the hook

Collect the things a reader needs to act before you start cutting the copy. For a community class, that might be the room, the day, the sign-up deadline, and who can attend. Write those facts in one place so you can check a title, caption and email against them later. The hook may change with the channel, but a different date in the subject and caption forces a reader to guess which version to trust.

Headline Analyzer breaks its score into visible rules. Use the word count, capitalization and number checks to compare two possible headlines. “Bring a pot to the spring seed swap” tells a reader more about the event than a broad promise even if a change costs rubric points. Check the wording against the actual page before keeping a number. The fixed point system can reward a number that means little to a reader or misses an important qualification in the story.

## Test an email subject beside the message

Put the proposed subject in Email Subject Line Tester and inspect the score parts. Look at the length first if the detail people need is at the end, then review matched phrases and the punctuation flags. The list works from phrases in the input. Inbox providers, recipient settings and sender reputation can affect what happens to the message. Use the checks as prompts for an editorial read of a real subject and its matching email.

If a subject describes a change, include the part of the change the audience needs to know and let the first line of the email supply the background. Compare a numerical subject with a plain alternative and ask which makes the message easier to find later. Before sending through a mailing system, verify that any merge token resolves to the right field or has a useful fallback. A token-shaped string can get a point in the rubric while still appearing literally to a recipient if the template is misconfigured.

## Assemble the caption and inspect the actual destination

Social Post Caption Builder takes a hook, body, tag list and URL text. Use the text you have already checked, then decide which tags are useful for the intended audience. Each destination row shows the assembled caption and its count against a built-in threshold. These counts use UTF-16 code units and include the full URL text. A destination can apply a different rule to a link or emoji, so verify your final version in the destination's own composer before posting.

Keep a separate copy for each destination if you make individual edits. The URL is included as text in the generated captions and the Instagram row can prompt you to check how the destination handles it. Before removing a sentence to save space, identify whether it explains who should respond, what to bring or when a sign-up closes. Keep the instructions that cannot be inferred from the title. Hashtag checks can help make variation across channels easier to review.

## Compare the three pieces before publishing

Read the headline, email subject, and chosen caption together. Verify the date and action once more and open the destination link in your own publishing workflow before using it. Ask whether a reader can tell where to find details if they encounter only one piece. When handing over the copy, label drafts with their destination and version so a colleague can select the intended text. Keep screenshots or output scores separate from the approved text when someone else will handle the actual posting.
`,
  "text-analysis-and-statistics": `Measure the version and unit that matter

## Set the scope before counting

Pick the exact passage a form, editor or reading list expects. A school submission may exclude the bibliography, while an email composer includes the subject in one field and the body in another. A quotation inside a caption may be counted as part of the caption. Keep a record of what you pasted so another person can reproduce the same measurement. With comparisons between versions, use the same start and end boundaries for both.

Word Count Tool groups everyday contractions and supported hyphen compounds using its word boundary rules. Some destinations have their own treatment of adjoining symbols, numbers or words in languages without spaces. If your limit is close, compare the output against the counter that makes the final decision. Use the frequency table when you want to see vocabulary patterns and the total when you need a submission figure. Including function words in the frequency table changes that view while leaving the draft's word total in place.

## Distinguish UTF-16, code points, graphemes and bytes

Character Count Tool shows several different units because a single visible mark can have several representations. A letter followed by a combining accent can form one perceived character. A face emoji can occupy two UTF-16 units, and an emoji sequence can occupy more. An API may reject UTF-8 byte payloads above a limit even when the character count looks small. Use the unit named by the specification you are working under and include spaces and line breaks when the whole text will be sent.

Try measuring a label that ends in an accented letter and an emoji. Compare the grapheme total with the byte total and note whether a limit refers to a visual label or to storage. The built-in reference rows give you quick comparisons for planning. A service can weigh characters or URLs differently. Before publishing text near a hard boundary, use the destination field as the last check. Removing a visual character may change the byte size by more than one.

## Use timing and sentence counts for revision

Reading Time Estimator divides the number of words by a rate you can adjust. Start with a realistic rate and time a representative paragraph with your own delivery if the script will be spoken. Names, pauses and audience questions all take time outside the simple model. If you have two planned readings, use the selected rate that matches each purpose and keep that assumption in your record.

Sentence Count Tool lists the recognized segments. Use the list to see whether initials and abbreviations changed the boundary count before quoting an average. A short paragraph with many segments might contain a series of steps, where the rhythm is appropriate. In a more technical passage the same average can hide one sentence that is carrying several distinct instructions. Mark the sentence to revisit and compare the same passage after editing.

## Read repetition statistics with their denominator

Keyword Density Analyzer reports frequencies relative to all word tokens. A term appearing three times in five words naturally takes a large share of a very small sample. The same three mentions in a longer passage can produce a much lower figure. Check the word total and term filters when comparing two outputs. Use recurrent phrases to find places where wording repeats unintentionally. A technical term that names the topic often needs to repeat for clarity. Choose a change because it makes the passage easier to read and keep the frequency output as evidence of what you inspected.
`,
  "localization-and-internationalization": `Trace a text mismatch to script, Unicode or bytes

## Establish what was received

When a word looks wrong after import, find out whether you have the original bytes or only the already displayed characters. A byte sequence can be tested with a codec. A string that looks right but compares unequal to another label may need normalization. A passage with unfamiliar wording may call for language evidence before either transformation. Preserve the original while experimenting so you can repeat the conversion from the same input rather than repeatedly transforming an altered copy.

When helping someone else track down a mismatch, ask for a small synthetic example that reproduces the behavior. A few letters, a combining accent, or an example byte sequence is easier to inspect than an entire customer export. Record where the text came from, which encoding the destination expects and what the displayed result looks like. Keep confidential source records out of troubleshooting messages when a made-up example works.

## Use language evidence with a representative sample

Language Detector compares Latin-script text with curated profiles using frequent words, distinctive letters and endings. Paste an ordinary paragraph if you have one. A company name, address or list of product labels can give weak evidence or skew the result. Pay attention to the script and confidence alongside the top label. A document can contain sections in more than one language, so check separate passages when the label keeps changing across a long sample.

The profile comparison helps you choose what to investigate next. It can show why one supported language ranked above another. A low-confidence result or an unsupported script is a useful reason to consult what is known about the source. Copy the report if a teammate needs the evidence values, and review the language of the passage with a speaker when the decision affects a published translation.

## Compare normalization forms before changing stored labels

Unicode Text Normalizer shows what happens when a text is composed or decomposed. A letter and a separate combining mark can look like a precomposed letter in the same font. Comparing the result and its change details can tell you whether the representations differ. Use the form a downstream index, search or file format expects, then verify both sides of any comparison with the same processing rule.

Compatibility forms can fold characters used for distinctive shapes or typography. Use them with a specific goal, particularly when working with identifiers or cited text. Optional control removal can also affect what a passage looks like or how the script behaves. Review any controls the tool reports before choosing to delete them. Make the decision with a known sample and keep the original source for cases where presentation carries meaning.

## Check encode and decode as separate steps

Character Encoding Converter can print a sequence of bytes in hex or Base64 and decode notation under the encoding you select. When verifying a transfer, start with the specified encoding. For example, enter a single accented letter as UTF-8 and inspect its hex output. Paste the output into decode mode with the same encoding to see whether the expected letter comes back. Trying a different encoding is a separate experiment. A plausible-looking result by itself is weak evidence of the original codec.

Pay attention to replacements. A character absent from a legacy codec can become a question mark and a malformed input byte sequence can produce a replacement character. If the missing data exists in the upstream bytes, return to those bytes and choose the correct decoding. Keep the verified unit, format and encoding together when passing the example to another person so they can reproduce the same check.
`,
  "specialized-and-academic": `Turn a research question into a claim you can defend

## Choose a topic the paper can actually cover

Thesis Statement Builder assembles a sentence from a topic, a position and optional reasons. Begin with the part of the research question that your available material can address. “Public information” covers almost anything. “Map labels on local trail signs” gives you a specific artifact and audience. Decide which result, practice or interpretation you want to explain. Keep your topic narrow enough that the paper can make an argument about it within its assigned length.

Try writing the scope as a noun phrase on a separate line before filling in the position. Give the position a verb that can complete that phrase. If the two fields each contain a subject, read the assembled sentence to decide which one belongs there. Where the sentence is doing several jobs, separate the main claim from a limit or example that belongs in the next sentence. A research paper can explain important terms after stating the main position, as long as the reader can tell what those terms refer to.

## Make each reason earn its place

Enter reasons on separate lines. Suppose your topic is “trail maps” and your position is “should mark seasonal closures near the route start.” One reason might concern whether visitors can change plans before leaving the entrance. Another might concern whether people can interpret two maps that cover overlapping territory. Read the reasons beside each other and check whether they add distinct support. If they both say readers need more information, choose the stronger one and look for evidence that addresses another part of the claim.

The builder supplies the joining language when reasons are present. If you paste complete sentences with their own introductions, reread the combined result for awkward transitions. A reason should connect to the position as written. If your evidence only concerns one park or one season, reflect that scope in the claim. Claims can become too broad when the clause that qualified the study is left behind in an earlier outline.

## Use the checks to plan a revision

Look at the prompts about length, vague terms or hedges when a thesis is hard to follow. Replacing a vague word with an observable detail can clarify what to look for in the sources. A short sentence may be enough when the claim and its test are obvious. In another assignment it may need a reason or an indication of scope. Read the specific prompt and decide which missing information would make the paper easier to follow.

A qualification can be essential. If a comparison applies only to first-time visitors or labels displayed at eye level, keep that condition rather than cutting it to improve the word count. Then ask whether your sources support the causal wording or only show an association. The builder checks wording patterns and lets you inspect the draft. The argument still depends on evidence that belongs in your paper and relationships you can explain to its reader.

## Carry the claim into the outline

Once you have a draft thesis, put its reasons next to the outline sections that support them. Check that the paper contains evidence for each reason and allows room for an exception or a competing explanation where appropriate. Return to the thesis after drafting. You may discover that your strongest example supports a narrower claim than you originally intended. Keep both versions if you want an instructor or coauthor to review how the argument changed. The copied sentence or report gives them wording to discuss alongside the evidence.
`,
};
