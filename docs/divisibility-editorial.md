# D19 · Workbook editorial review

## Scope and evidence

This is a technical and language review of the D18 workbook. All cases come from the original pilot. No classroom observations, native-speaker sign-off or screen reader results are available. Each edition has its own check below. The strings shown to learners always follow the active edition.

Work from the prompt to an incomplete answer, a correction, a worked example, another attempt and the return link. Compare the rendered words, input names, diagram labels and spoken arithmetic with the same case values. Use the [reading pass](../tests/e2e/divisibility-editorial.spec.ts) for the initial and worked views and [field checks](../tests/unit/divisibility-wording.test.ts) for isolated labels. Existing activity suites test incorrect answers and the boundaries of each explanation. A script check can detect missing replacements or a foreign alphabet. It cannot certify idiom, pronunciation or whether a child understands a question.

## English

| Case | Finding | Correction or decision | Review |
| --- | --- | --- | --- |
| D1 add, D3 intersection | The minimum is a change. The two conditions apply together. | Ask for the smallest amount to add. Require all qualifying digits in the mission and the intersection. For 24?2 and tests for 4 and 6, 2412 and 2472 both work. | Automated checks and code review. Human review pending. |
| D6 and D10 | “Every number” alone can include options outside the list. | Limit D6 to the displayed list, as in D10. Keep rule choice separate. | Automated checks. Human review pending. |
| D7 at 48, 49, 50 and 53 in sixes | A running sentence would read awkwardly when a count changes to one. | Keep four named counts in the picture description. Start each change from the original total. | Automated checks. Human review pending. |
| D9 tiles | “Either” can sound like a free choice. | Require full rows in both arrangements using the same stock. | Code review. Human review pending. |

## Ukrainian

| Case | Finding | Correction or decision | Review |
| --- | --- | --- | --- |
| D1 add and D7 | The minimum had two phrasings. A saved-edit message also assumed the learner's gender. | Use the same minimum qualifier in each question. Refer to the answer when explaining a conflicting edit. | Automated checks and code review. Human review pending. |
| D6 and D10 | “All options” may invite selecting the whole list. | Ask for every listed number satisfying the test. Keep an incomplete set distinct from a wrong rule. | Automated checks. Human review pending. |
| D7 diagram and D9 zero | A bare field position is ambiguous when the controls wrap. | Label counts separately. Name the minimum-change field when explaining zero. | Automated checks. Human review pending. |

## Russian

| Case | Finding | Correction or decision | Review |
| --- | --- | --- | --- |
| D1 add and D7 | A request for the “smallest number” can mean the final total. The D7 input names lost the minimum when read alone. | Put the minimum in each add or remove question and keep the original total in the instruction. Use a neutral reference to a conflicting answer. | Automated checks and code review. Human review pending. |
| D6 and D10 | Selecting all options can be confused with finding every valid one. | Require all matching entries in the list. | Automated checks. Human review pending. |
| D7 diagram and D9 change | The change label did not specify the minimum. The zero hint relied on field order. | Use named counts and an explicit minimum-change label. Refer to that field by name. | Automated checks. Human review pending. |

A second agent reviewed the three editions and identified a singular English instruction in D3. The mission and the final intersection now explicitly request all matching digits in each language. The [field checks](../tests/unit/divisibility-wording.test.ts) cover both labels. The Russian album case now requires both arrangements explicitly. In Ukrainian and Russian the retry question for an excessive change asks for a smaller adjustment in the permitted direction.

## Arithmetic and disclosure checks across editions

| Flow | Comparison and retry boundary |
| --- | --- |
| D1 and D2 | A single valid digit differs from all valid digits. Linked gaps share one digit. An initial zero is excluded. Confirm the rule, marked positions and calculation in study. Return to the original exercise with its original draft. |
| D3 and D4 | For 4 and 6, 12 passes both tests. Intersect the sets. Distinguish two tiles bearing zero by position. Explain an impossible order separately from a missing response. |
| D5 | One example that works cannot establish an always-true claim. Check the counterexample, the condition that fails and the explanation after retry. |
| D6 and D10 | For 4314 the offered divisors 2, 3 and 6 work. The last two digits rule out 4 and 12. A correct set with an incorrect rule needs different feedback from a missing divisor. Preserve the checked view on return. |
| D7 and D8 | At 50 in groups of six, two stay outside, removing two or adding four works. At 48 both changes are zero. Include both interval ends. From 1345 through 1403 there is no number ending in 4 divisible by both 3 and 4. A blank is not an empty set. |
| D9 | For bags of four and six, 50 becomes 60 by adding 10 or 48 by setting aside two. At 48 the change is zero. Keep the two actions separate. |
| Digits path | The same ending does not decide the result for 5624 and 5724. Their digits add to 17 and 18. Check the chosen folder and method separately. |
| Arrays path | A single stock fills both layouts. The first positive total for rows of six and nine is 18. A larger valid total still misses “smallest”. |
| Sharing path | Of 67 lanterns, 60 fit racks of four and six. Leave seven at the desk. Buying more is unavailable. Preserve the original language and step on return. |

The six directed switches use an unfinished D9 answer at 50. Keep both selected sizes, the add action, change 10 and partial total 6. Reopen in the destination edition, complete 60 and retry. The accessible name of the change field must still require the minimum. The test checks the learner-facing task for premature disclosure. It does not expose a parallel translation.

## Remaining review

A fluent adult for each edition should read the prompts and diagram descriptions aloud, check pauses in arithmetic, and record any ambiguous quantifier or inflection against a specific case and build. Keep the [editorial review protocol](language-selection.md#editorial-review) open until that review and the device checks are recorded.
