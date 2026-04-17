import { Notebook } from '../types'

export const exportToWord = (notebook: Notebook) => {
  let htmlContent = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" 
          xmlns:w="urn:schemas-microsoft-com:office:word" 
          xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8"><title>${notebook.title}</title></head>
    <body>
    <h1 style="color: #333; border-bottom: 2px solid #0078d4; padding-bottom: 10px;">${notebook.title}</h1>
  `

  notebook.chapters.forEach(chapter => {
    htmlContent += `<h2 style="color: #0078d4; margin-top: 30px;">${chapter.title}</h2>`
    
    chapter.pages.forEach(page => {
      htmlContent += `
        <h3 style="color: #555;">${page.title}</h3>
        <div style="margin-left: 20px; line-height: 1.6;">
          ${page.content.replace(/\n/g, '<br>')}
        </div>
      `
    })
  })

  htmlContent += '</body></html>'

  const blob = new Blob(['\ufeff', htmlContent], {
    type: 'application/msword'
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${notebook.title}.doc`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export const exportToPdf = (notebook: Notebook) => {
  let content = `
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
        h1 { color: #333; border-bottom: 2px solid #0078d4; padding-bottom: 10px; }
        h2 { color: #0078d4; margin-top: 30px; page-break-before: always; }
        h2:first-of-type { page-break-before: avoid; }
        h3 { color: #555; }
        .page-content { margin-left: 20px; white-space: pre-wrap; }
      </style>
    </head>
    <body>
      <h1>${notebook.title}</h1>
  `

  notebook.chapters.forEach(chapter => {
    content += `<h2>${chapter.title}</h2>`
    
    chapter.pages.forEach(page => {
      content += `
        <h3>${page.title}</h3>
        <div class="page-content">${page.content}</div>
      `
    })
  })

  content += '</body></html>'

  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(content)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 250)
  }
}

export const exportAllToWord = (notebooks: Notebook[]) => {
  let htmlContent = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" 
          xmlns:w="urn:schemas-microsoft-com:office:word" 
          xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="utf-8"><title>全部笔记</title></head>
    <body>
    <h1 style="color: #333; border-bottom: 2px solid #0078d4; padding-bottom: 10px;">全部笔记</h1>
  `

  notebooks.forEach(notebook => {
    htmlContent += `<h2 style="color: #0078d4; margin-top: 30px;">${notebook.title}</h2>`
    
    notebook.chapters.forEach(chapter => {
      htmlContent += `<h3 style="color: #555;">${chapter.title}</h3>`
      
      chapter.pages.forEach(page => {
        htmlContent += `
          <h4>${page.title}</h4>
          <div style="margin-left: 20px; line-height: 1.6;">
            ${page.content.replace(/\n/g, '<br>')}
          </div>
        `
      })
    })
  })

  htmlContent += '</body></html>'

  const blob = new Blob(['\ufeff', htmlContent], {
    type: 'application/msword'
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = '全部笔记.doc'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export const exportAllToPdf = (notebooks: Notebook[]) => {
  let content = `
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
        h1 { color: #333; border-bottom: 2px solid #0078d4; padding-bottom: 10px; }
        h2 { color: #0078d4; margin-top: 30px; page-break-before: always; }
        h2:first-of-type { page-break-before: avoid; }
        h3 { color: #555; }
        h4 { color: #777; }
        .page-content { margin-left: 20px; white-space: pre-wrap; }
      </style>
    </head>
    <body>
      <h1>全部笔记</h1>
  `

  notebooks.forEach(notebook => {
    content += `<h2>${notebook.title}</h2>`
    
    notebook.chapters.forEach(chapter => {
      content += `<h3>${chapter.title}</h3>`
      
      chapter.pages.forEach(page => {
        content += `
          <h4>${page.title}</h4>
          <div class="page-content">${page.content}</div>
        `
      })
    })
  })

  content += '</body></html>'

  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(content)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 250)
  }
}