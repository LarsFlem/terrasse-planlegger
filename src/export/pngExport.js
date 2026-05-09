export function exportStageAsPng(stageId, filename) {
  const canvas = document.querySelector(`#${stageId} canvas`)
  if (!canvas) {
    alert('Fant ikke tegningen.')
    return
  }
  const dataUrl = canvas.toDataURL('image/png')
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}
