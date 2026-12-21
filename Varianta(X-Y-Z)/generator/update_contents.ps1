param([string]$File,[string]$Pdf)
$ErrorActionPreference='Stop'
$word=New-Object -ComObject Word.Application
try {
 $word.Visible=$false
 $word.DisplayAlerts=0
 $d=$word.Documents.Open($File,$false,$false,$false)
 if ($d.ReadOnly) {throw 'Word opened document read-only'}
 $toc=$d.TablesOfContents.Item(1)
 $toc.UpperHeadingLevel=1
 $toc.LowerHeadingLevel=2
 $toc.Update()
 $toc.Range.Font.Size=10
 $toc.Range.ParagraphFormat.SpaceBefore=0
 $toc.Range.ParagraphFormat.SpaceAfter=0
 $toc.Range.ParagraphFormat.LineSpacingRule=0
 $d.Repaginate()
 $toc.UpdatePageNumbers()
 $d.Save()
 if($Pdf){$d.ExportAsFixedFormat($Pdf,17)}
 Write-Output "TOC updated, pages: $($d.ComputeStatistics(2))"
} finally {
 if ($d){$d.Close(0)}
 $word.Quit()
}
