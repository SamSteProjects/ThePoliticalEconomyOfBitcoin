#import "@preview/orange-book:0.7.1": book, part, chapter, appendices

#show: book.with(
  title: [$title$],
  subtitle: [$subtitle$],
  author: "$for(by-author)$$it.name.literal$$sep$, $endfor$",
  lang: "$lang$",
  main-color: brand-color.at("primary", default: blue),
  outline-depth: $toc-depth$,
  part-font-size: 40pt,
  outline-small-depth: 1,
)

// Keep the book's single titled contents and suppress the per-part repeats.
#show outline.where(title: none): it => []
