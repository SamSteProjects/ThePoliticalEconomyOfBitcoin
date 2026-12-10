-- Single-document editions resolve chapter references to their shared anchors.
function Link(link)
  local fragment = link.target:match("%.qmd#(.+)$")
  if fragment then
    link.target = "#" .. fragment
  elseif link.target:match("^file:") then
    return link.content
  elseif link.target:match("^downloads/") or link.target:match("^%.%./downloads/")
      or link.target:match("%.bib$") or link.target:match("third%-party%-notices%.txt$") then
    return link.content
  end
  return link
end

function RawBlock(block)
  if block.format == "html" and
      (block.text:match("<script") or block.text:match("data%-econ%-lab")
       or block.text:match("data%-sector%-replay") or block.text:match("data%-opening%-replay")) then
    return {}
  end
  return block
end
