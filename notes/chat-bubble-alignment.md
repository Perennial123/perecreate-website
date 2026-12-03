# Chat bubble alignment: what changed and why

*Notes from 2 Dec 2026. These cover the chat bubble on top of the Merchant Pere picture in `index.html` / `styles.css`.*

---

## The goal

`Pere_chat_bubble.png` and `Merchant_pere.png` are both **1920 × 1080**. The bubble was drawn as a see-through layer meant to sit *exactly* on top of the merchant picture. So the bubble image needs the **same size and the same top-left corner** as the merchant image.

That worked by accident while both images were `width: 100%`. When the merchant image became 75% wide with a 50px border, the two stopped lining up.

---

## Bug 1: "z-index isn't working, the bubble is underneath"

**What was really happening:** the bubble *was* on top. It had been pushed sideways, so most of it was off-screen.

**Cause:** `display: inline-block` had been added to `.chat-bubble img`.

### Concept: z-index only works on positioned elements
`z-index` does nothing unless the element has `position` set to something other than `static`. Grid and flex items are the exception. The bubble had `position: absolute`, so its `z-index: 1` *was* working.

### Concept: the "static position"
An element with `position: absolute` but **no `top` / `left` / `right` / `bottom`** stays where it *would have been* in normal flow. That spot is its "static position".

- As a **block**, it would start at the left edge of the line.
- As an **inline-block**, it behaves like a word in a sentence. `body` has `text-align: center`, so that "word" was centered, and its left edge landed in the middle of the page.

**Fix:** remove `inline-block`, so the image goes back to `display: block` from the global `img` rule.

---

## Bug 2: the bubble was the wrong size and in the wrong place

### Concept: the containing block
An absolutely positioned element measures **everything** against its **containing block**. That's its sizes in `%`, plus `top`, `left`, `right` and `bottom`. The containing block is:

- the nearest ancestor that has `position` set (`relative`, `absolute`, `fixed`, `sticky`), or
- if there isn't one, **the browser window**.

Nothing above `.chat-bubble img` had `position` set. So `width: 100%` meant "100% of the window", not "100% of the merchant picture".

### The fix: one shared, positioned frame

```html
<div class="chat-merchant">          <!-- the frame: position: relative -->
    <div class="chat-bubble"> ... </div>   <!-- absolute layers -->
    <div class="merchant-pere"> ... </div> <!-- the picture, in normal flow -->
</div>
```

```css
.chat-merchant {
    position: relative;        /* becomes the containing block */
    width: 75%;
    margin: 10px auto;         /* auto left/right = centered */
    border: 50px solid rgb(142, 226, 228);
    border-radius: 60px;
    overflow: hidden;
    container-type: inline-size;
}

.merchant-pere img {
    width: 100%;               /* fills the frame */
    height: auto;
    margin: 0;
    display: block;
}
```

The **border moved from the image to the frame**. That's the key idea. Absolute children are placed **inside the border** of their containing block (the "padding box"). So the frame's inside is exactly the merchant picture's box:

```
.chat-merchant
┌──────────── 50px border ────────────┐
│ ┌─────────────────────────────────┐ │
│ │ (0,0) ← absolute layers start   │ │
│ │                                 │ │
│ │   merchant img (width: 100%)    │ │
│ │   bubble img   (width: 100%)    │ │  ← same box, so they line up
│ │                                 │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

Now `.chat-bubble img { width: 100% }` means "100% of the merchant picture". The bubble scales with it at any window size.

> **Why `.chat-merchant` and not `.merchant-pere`?**
> If the bubble lived *inside* `.merchant-pere`, the rule `.merchant-pere img` would match the bubble image too. `.merchant-pere img` and `.chat-bubble img` are equally specific, so whichever comes later in the file wins. A separate wrapper avoids that fight.

### About `top: 0; left: 0`
I first added `top: 0; left: 0` to `#chat-button, #chat, .chat-bubble img`. You've since removed it, and the page still renders identically. That's because of the **static position** again. `.chat-bubble` is the **first** thing inside `.chat-merchant`, so "where it would have been" is already the top-left corner.

The catch: it now depends on HTML order. If `.chat-bubble` is ever moved *below* `.merchant-pere`, its static position becomes "under the picture" and the bubble drops down. Writing `top: 0; left: 0` makes the position explicit, so the order stops mattering.

---

## The chat text

### Concept: % padding and margin use the containing block's *width*
`#chat` uses `padding-left: 61%` and `padding-top: 13.5%`. Percentage padding and margin are measured against the containing block's **width**, even the top and bottom ones.

- **Before:** the containing block was the window, which was roughly as wide as the full-width picture.
- **Now:** the containing block is `.chat-merchant`, which is exactly as wide as the picture.

So the numbers you'd tuned still mean "a share of the picture's width", and the text lands in the same spot on the bubble.

### Concept: `vw` vs `cqw`
`font-size: 2.5vw` means 2.5% of the **window** width. Once the picture shrank to 75% of the page, the text stayed big while the bubble got smaller, and the text spilled out.

```css
.chat-merchant { container-type: inline-size; }  /* "measure me" */
#chat          { font-size: 2.5cqw; }            /* 2.5% of .chat-merchant's width */
```

- `container-type: inline-size` turns `.chat-merchant` into a **query container**.
- `cqw` is 1% of the nearest query container's width. It's like `vw`, but for a box instead of the window.
- `#chat` has `width: 10em`, and `em` follows the font size. So the text box's width scales too.

(A query container can't size itself from its own contents. That's fine here because it has `width: 75%`.)

---

## Small details

| Property | Why it's there |
|---|---|
| `overflow: hidden` on the frame | Clips the picture to the frame's rounded inner corners. The inner corner radius = `border-radius` − border width = 60 − 50 = **10px**. |
| `display: block` on the merchant img | Inline images sit on the text baseline and leave a small gap underneath for letters like g/y. A block image has no gap. |
| `line-height: 0` on `.merchant-pere` | Was the old fix for that gap. It's **no longer needed** now that the image is `display: block`, so you can delete it. |
| `margin: 10px auto` | `auto` on the left and right centers a block that has a set width. |

---

## Try it yourself (to see each concept)

1. **Change `.chat-merchant`'s `width` from `75%` to `50%`.** The picture, bubble and text should all shrink together.
2. **Comment out `position: relative` on `.chat-merchant`.** The bubble goes back to measuring against the window, and you'll see Bug 2 again.
3. **Change `2.5cqw` back to `2.5vw`.** Then make the browser window narrower and wider, and watch the text drift out of the bubble.
4. **Move the `.chat-bubble` div below `.merchant-pere` in the HTML.** Watch the bubble drop. Then add `top: 0; left: 0` back and it snaps into place.
5. **Set `#chat-button`'s `opacity` to `0.5`.** You'll see the invisible click area. It currently sits over Pere's head.
