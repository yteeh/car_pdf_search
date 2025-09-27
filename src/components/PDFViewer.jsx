import React, { useState, useEffect, useRef } from 'react'
import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Download, Maximize } from 'lucide-react'
import * as pdfjsLib from 'pdfjs-dist'

// PDF.js 配置 - 使用本地worker文件避免CDN加载问题
pdfjsLib.GlobalWorkerOptions.workerSrc = `/pdfjs/pdf.worker.min.js`

const PDFViewer = ({ pdfFile, searchResults, currentSearchIndex, onSearchResultChange }) => {
  const [pdfDoc, setPdfDoc] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [scale, setScale] = useState(1.2)
  const [totalPages, setTotalPages] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  
  const canvasRef = useRef(null)
  const containerRef = useRef(null)

  // 加载PDF文档
  useEffect(() => {
    if (!pdfFile) return

    const loadPDF = async () => {
      try {
        setIsLoading(true)
        setError(null)
        
        // 使用模拟的PDF URL，实际项目中需要替换为真实PDF文件
        const loadingTask = pdfjsLib.getDocument({
          url: pdfFile.path,
          cMapUrl: `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/cmaps/`,
          cMapPacked: true,
        })
        
        const pdf = await loadingTask.promise
        setPdfDoc(pdf)
        setTotalPages(pdf.numPages)
        setCurrentPage(1)
      } catch (err) {
        console.error('PDF加载错误:', err)
        setError('PDF文件加载失败，请检查文件路径或网络连接')
      } finally {
        setIsLoading(false)
      }
    }

    loadPDF()
  }, [pdfFile])

  // 渲染PDF页面
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(currentPage)
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        
        const viewport = page.getViewport({ scale })
        canvas.width = viewport.width
        canvas.height = viewport.height

        const renderContext = {
          canvasContext: ctx,
          viewport: viewport
        }
        
        await page.render(renderContext).promise
      } catch (err) {
        console.error('页面渲染错误:', err)
      }
    }

    renderPage()
  }, [pdfDoc, currentPage, scale])

  // 页面导航
  const goToPreviousPage = () => {
    setCurrentPage(prev => Math.max(1, prev - 1))
  }

  const goToNextPage = () => {
    setCurrentPage(prev => Math.min(totalPages, prev + 1))
  }

  const goToPage = (pageNumber) => {
    const page = Math.max(1, Math.min(totalPages, parseInt(pageNumber) || 1))
    setCurrentPage(page)
  }

  // 缩放控制
  const zoomIn = () => {
    setScale(prev => Math.min(3, prev + 0.2))
  }

  const zoomOut = () => {
    setScale(prev => Math.max(0.5, prev - 0.2))
  }

  // 跳转到搜索结果
  useEffect(() => {
    if (searchResults.length > 0 && currentSearchIndex < searchResults.length) {
      const result = searchResults[currentSearchIndex]
      setCurrentPage(result.page)
    }
  }, [currentSearchIndex, searchResults])

  // 全屏查看
  const enterFullscreen = () => {
    const element = containerRef.current
    if (element.requestFullscreen) {
      element.requestFullscreen()
    }
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full bg-white rounded-lg border border-gray-200">
        <div className="text-center text-red-600">
          <p className="text-lg font-medium">加载失败</p>
          <p className="text-sm mt-2">{error}</p>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-white rounded-lg border border-gray-200">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">正在加载PDF文档...</p>
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="bg-white rounded-lg shadow-sm border border-gray-200 pdf-viewer">
      {/* 工具栏 */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center space-x-2">
          <button
            onClick={goToPreviousPage}
            disabled={currentPage <= 1}
            className="p-2 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            title="上一页"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          
          <div className="flex items-center space-x-2">
            <input
              type="number"
              value={currentPage}
              onChange={(e) => goToPage(e.target.value)}
              min="1"
              max={totalPages}
              className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
            />
            <span className="text-sm text-gray-600">/ {totalPages}</span>
          </div>
          
          <button
            onClick={goToNextPage}
            disabled={currentPage >= totalPages}
            className="p-2 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            title="下一页"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={zoomOut}
            disabled={scale <= 0.5}
            className="p-2 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            title="缩小"
          >
            <ZoomOut className="h-5 w-5" />
          </button>
          
          <span className="text-sm text-gray-600">{Math.round(scale * 100)}%</span>
          
          <button
            onClick={zoomIn}
            disabled={scale >= 3}
            className="p-2 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            title="放大"
          >
            <ZoomIn className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={enterFullscreen}
            className="p-2 rounded-lg hover:bg-gray-200"
            title="全屏查看"
          >
            <Maximize className="h-5 w-5" />
          </button>
          
          <button
            onClick={() => window.open(pdfFile.path, '_blank')}
            className="p-2 rounded-lg hover:bg-gray-200"
            title="下载PDF"
          >
            <Download className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* PDF显示区域 */}
      <div className="p-4 overflow-auto max-h-[calc(100vh-200px)]">
        <div className="flex justify-center">
          <canvas ref={canvasRef} className="shadow-sm" />
        </div>
      </div>

      {/* 搜索状态提示 */}
      {searchResults.length > 0 && (
        <div className="p-3 border-t border-gray-200 bg-blue-50">
          <div className="flex items-center justify-between text-sm">
            <div>
              <span className="font-medium">搜索结果：</span>
              <span className="text-blue-700 ml-2">
                第 {currentSearchIndex + 1} 个结果（共 {searchResults.length} 个）
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-600">高亮颜色：</span>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-red-400 rounded"></div>
                <span className="text-xs">标题(3分)</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-yellow-400 rounded"></div>
                <span className="text-xs">描述/表格(2分)</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-blue-400 rounded"></div>
                <span className="text-xs">正文(1分)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PDFViewer
