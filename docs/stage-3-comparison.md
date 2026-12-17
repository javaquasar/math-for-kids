# Stage 3 · From the picture to an answer

The [Stage 2 release](pilot-readiness.md#stage-2-publication) at `86362e0` is the comparison point for the local [Stage 3 candidate](improvement-plan.md#3-shorten-the-route-from-the-question-to-the-answer). The [original audit](experience-audit.md#visual-hierarchy-and-navigation) remains unchanged.

## What fits on a phone

In C05 at 360 × 744, the bottom of the picture used to be 694 px above the input in English, 785 px in Ukrainian and 765 px in Russian. The gap is now **47 px** in each language. The learner can tap the field and still see the complete question, board, label, Check and Hint. Opening the page still requires a scroll to reach the field. The model stays live with the manual controls closed.

| First view | Field focused |
| --- | --- |
| ![Ukrainian question and first part of the board](assets/stage-3/uk-360-100-initial.png) | ![Question, all four plates, eleven oranges and empty field together](assets/stage-3/uk-360-100-focus.png) |

### Reproduction

Use the packaged client under `/math-for-kids/` in Chromium with touch enabled and reduced motion. For each cell start with a clean browser context, set the active language, open `review/C05/` case A and wait for the input, fonts and two animation frames. Record viewport bounds with `getBoundingClientRect()`. Tap the empty input, wait two more frames and repeat. Keep the optional tools closed. Repeat with the root font size set to 200%. These checks cover 24 configurations per build.

The table reports vertical positions rounded to CSS pixels at normal text. The question and picture stayed at their original positions before tapping. Each arrow shows the baseline and candidate. The last column gives the visible board and input bounds after tapping in the candidate.

| Language | Viewport | Question top | Picture top–bottom | Field top | Check top | Focused picture / field |
| --- | --- | ---: | --- | --- | --- | --- |
| en | 320 × 640 | 329 | 493–757 | 1474 → 804 | 1535 → 865 | 9–273 / 320–365 |
| en | 360 × 744 | 329 | 493–794 | 1488 → 841 | 1549 → 902 | 172–473 / 520–565 |
| en | 768 × 944 | 192 | 304–816 | 1266 → 875 | 1329 → 937 | 193–705 / 764–810 |
| en | 944 × 720 | 197 | 318–768 | 351 → 351 | 414 → 414 | 261–711 / 294–341 |
| uk | 320 × 640 | 433 | 632–896 | 1680 → 943 | 1741 → 1004 | 9–273 / 320–365 |
| uk | 360 × 744 | 385 | 549–850 | 1635 → 897 | 1696 → 958 | 172–473 / 520–565 |
| uk | 768 × 944 | 238 | 349–861 | 1335 → 920 | 1398 → 983 | 192–704 / 763–810 |
| uk | 944 × 720 | 242 | 363–813 | 396 → 396 | 460 → 460 | 261–711 / 294–342 |
| ru | 320 × 640 | 433 | 632–896 | 1680 → 943 | 1741 → 1004 | 9–273 / 320–365 |
| ru | 360 × 744 | 385 | 549–850 | 1615 → 897 | 1676 → 958 | 172–473 / 520–565 |
| ru | 768 × 944 | 238 | 349–861 | 1335 → 920 | 1398 → 983 | 192–704 / 763–810 |
| ru | 944 × 720 | 242 | 363–813 | 396 → 396 | 460 → 460 | 261–711 / 294–342 |

At 200% root text, all twelve candidate configurations kept the focused input fully visible. None of the 24 candidate configurations overflowed horizontally before or after focus. At 320 × 640 with double text the board scrolls above the field. The [return link](assets/stage-3/uk-320-200-focus.png) takes keyboard focus back to the same picture. Check the draft, plate counts, selection and a zero answer separately.

### Matched captures

Ukrainian, C05 A, normal text. Each image shows one viewport. The 360 px row is also embedded above.

| Viewport | Stage 2 | Stage 3 |
| --- | --- | --- |
| 320 × 640 | [initial](assets/stage-3/before-uk-320-100-initial.png) · [focus](assets/stage-3/before-uk-320-100-focus.png) | [initial](assets/stage-3/uk-320-100-initial.png) · [focus](assets/stage-3/uk-320-100-focus.png) |
| 360 × 744 | [initial](assets/stage-3/before-uk-360-100-initial.png) · [focus](assets/stage-3/before-uk-360-100-focus.png) | [initial](assets/stage-3/uk-360-100-initial.png) · [focus](assets/stage-3/uk-360-100-focus.png) |
| 768 × 944 | [initial](assets/stage-3/before-uk-768-100-initial.png) · [focus](assets/stage-3/before-uk-768-100-focus.png) | [initial](assets/stage-3/uk-768-100-initial.png) · [focus](assets/stage-3/uk-768-100-focus.png) |
| 944 × 720 | [initial](assets/stage-3/before-uk-944-100-initial.png) · [focus](assets/stage-3/before-uk-944-100-focus.png) | [initial](assets/stage-3/uk-944-100-initial.png) · [focus](assets/stage-3/uk-944-100-focus.png) |

## Finding the next step

At 360 × 744 the Terms and rules link on [Learn](assets/stage-3/uk-learn.png) moved from y = 986 to 303 in English and from 1003 to 372 in Ukrainian and Russian. On the [cover](assets/stage-3/uk-home.png) and in [empty Review](assets/stage-3/ru-review.png), one filled action opens Sharing directly. Back restores the caller. A direct lesson URL still leads back to the topic. In [Sharing](assets/stage-3/en-sharing.png) the four jumps keep the current model, and the practice list runs from 01 through 06.

On the study side the learner can count [the two loose oranges](assets/stage-3/ru-term.png), follow [both sides of a rectangle](assets/stage-3/uk-factor.png) or compare [the changed digit and addend](assets/stage-3/en-digit.png). The optional worked step carries no score. The existing R2 page keeps its own picture and quantities. See the [language and disclosure rules](language-selection.md#reference-examples).

## Finding a choice

Compare C07 in grayscale at 360 × 744. The [previous idle rows](assets/stage-3/before-en-gray.png) used a faint edge. The [new idle rows](assets/stage-3/en-gray.png) use `#778494` with 3.81∶1 contrast against white. The [selected radio](assets/stage-3/en-gray-selected.png) and [keyboard focus ring](assets/stage-3/en-gray-focus.png) remain distinct. The browser test checks the actual computed boundary against the row fill at all four widths.

## Remaining checks

Use the [QA scenarios](quality-assurance.md#stage-3-entry-and-layout-checks) on a physical phone with its software keyboard, listen with a screen reader and observe where a learner chooses to tap. Chromium measurements alone cannot establish those outcomes. The captures use only the project's synthetic pilot material and fresh profiles.
