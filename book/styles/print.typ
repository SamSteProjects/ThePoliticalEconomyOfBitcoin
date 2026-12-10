// A digital edition may start the next part on either face.
#show pagebreak.where(to: "odd"): pagebreak(weak: true)

// Narrow table cells need a ragged right edge for readable spacing.
#show table.cell: set par(justify: false)
