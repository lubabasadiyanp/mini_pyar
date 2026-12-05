import { useEffect, useState } from 'react'

// Text of the current file, or null until it has been read. Never returns a previous file's text.
export function useFileText(file: File | null) {
  const [read, setRead] = useState<{ file: File; text: string } | null>(null)
  useEffect(() => {
    if (!file) return
    let active = true
    void file.text().then((text) => { if (active) setRead({ file, text }) })
    return () => { active = false }
  }, [file])
  return file && read?.file === file ? read.text : null
}
