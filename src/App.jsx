import React, { useState, useEffect } from 'react'
import { Search, FileText, ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from 'lucide-react'
import PDFViewer from './components/PDFViewer'
import PDFList from './components/PDFList'
import SearchBar from './components/SearchBar'
import SearchResultsPreview from './components/SearchResultsPreview'

function App() {
  const [selectedPDF, setSelectedPDF] = useState(null)
  const [searchResults, setSearchResults] = useState([])
  const [currentSearchIndex, setCurrentSearchIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [pdfFiles, setPdfFiles] = useState([])
  const [synonyms, setSynonyms] = useState({})

  // 加载PDF文件数据
  useEffect(() => {
    const loadPDFData = async () => {
      try {
        const response = await fetch('/pdfs/sample-pdf-info.json')
        const data = await response.json()
        setPdfFiles(data.pdfs)
        setSynonyms(data.synonyms || {})
        
        // 初始化选择第一个PDF
        if (data.pdfs.length > 0 && !selectedPDF) {
          setSelectedPDF(data.pdfs[0])
        }
      } catch (error) {
        console.error('加载PDF数据失败:', error)
        // 如果加载失败，使用默认数据
        const defaultPdfFiles = [
          {
            id: 1,
            name: "一汽解放新款J6L整车线束图",
            path: "/pdfs/一汽解放_新款J6L_整车线束图【含各类选装配置】【锡柴自主FA10-气驱罐】【国六】.pdf",
            description: "一汽解放新款J6L车型整车线束图，包含各类选装配置，锡柴自主FA10发动机，气驱罐系统，国六排放标准",
            size: "13",
            pages: "13",
            keywords: ["一汽解放", "J6L", "线束图", "锡柴FA10", "气驱罐", "国六", "整车电气", "选装配置", "挂车控制模块", "ECU", "传感器"]
          },
          {
            id: 2,
            name: "陕汽轩德翼3整车电路图",
            path: "/pdfs/陕汽_轩德翼3_整车电路图【玉柴ECI-CFV天然气系统_Econtrol120针ECU】【国六】分页版.pdf",
            description: "陕汽轩德翼3车型整车电路图，玉柴ECI-CFV天然气系统，Econtrol120针ECU，国六排放标准，分页版",
            size: "23",
            pages: "23",
            keywords: ["陕汽", "轩德翼3", "电路图", "玉柴ECI-CFV", "天然气系统", "Econtrol ECU", "国六", "整车电路", "发动机控制", "传感器系统"]
          },
          {
            id: 3,
            name: "江铃福顺整车电路图册",
            path: "/pdfs/江铃_福顺_整车电路图册【ADAS、AT】【二阶段】【20230703】.pdf",
            description: "江铃福顺车型整车电路图册，包含ADAS高级驾驶辅助系统和自动变速箱系统，二阶段标准，2023年7月版本",
            size: "268",
            pages: "268",
            keywords: ["江铃", "福顺", "电路图册", "ADAS", "自动变速箱", "驾驶辅助", "整车电气", "传感器", "控制模块", "ECU"]
          },
          {
            id: 4,
            name: "DFH系列汽车使用手册",
            path: "/pdfs/412-DFH1180E3.DFH5180CCYE3.DFH5180XXYE3系列汽车使用手册(D560.KR20.KR21.H1909).pdf",
            description: "DFH1180E3、DFH5180CCYE3、DFH5180XXYE3系列汽车使用手册，包含整车电气系统和电路图说明",
            size: "14",
            pages: "14",
            keywords: ["DFH系列", "使用手册", "整车电气", "电路图", "控制系统", "传感器", "继电器", "保险丝", "线束"]
          }
        ]
        setPdfFiles(defaultPdfFiles)
        if (defaultPdfFiles.length > 0 && !selectedPDF) {
          setSelectedPDF(defaultPdfFiles[0])
        }
      }
    }

    loadPDFData()
  }, [selectedPDF])

  // 处理PDF选择
  const handlePDFSelect = (pdf) => {
    setSelectedPDF(pdf)
    setSearchResults([])
    setCurrentSearchIndex(0)
  }

  // 处理搜索
  const handleSearch = async (keyword) => {
    if (!selectedPDF || !keyword.trim()) {
      setSearchResults([])
      return
    }

    setIsLoading(true)
    
    try {
      const response = await fetch('http://localhost:3003/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          keyword: keyword.trim(),
          pdfPath: selectedPDF.path
        })
      })
      
      if (!response.ok) {
        throw new Error('搜索请求失败')
      }
      
      const data = await response.json()
      
      console.log('搜索响应数据:', data) // 添加调试日志
      
      // 转换后端返回的数据格式
      const searchResults = data.results.map(result => ({
        page: result.page,
        relevance: result.relevance,
        title: result.title,
        preview: result.preview,
        matches: result.matches
      }))
      
      console.log('转换后的搜索结果:', searchResults) // 添加调试日志
      
      setSearchResults(searchResults)
      setCurrentSearchIndex(0)
    } catch (error) {
      console.error('搜索错误:', error)
      // 如果后端搜索失败，使用前端简单搜索作为降级方案
      const fallbackResults = await fallbackSearch(keyword, selectedPDF)
      setSearchResults(fallbackResults)
      setCurrentSearchIndex(0)
    } finally {
      setIsLoading(false)
    }
  }

  // 降级搜索方案（当后端不可用时）
  const fallbackSearch = async (keyword, pdf) => {
    // 基于PDF的关键词进行简单匹配
    const keywordLower = keyword.toLowerCase()
    const matches = []
    
    // 在PDF的描述和关键词中搜索
    if (pdf.description && pdf.description.toLowerCase().includes(keywordLower)) {
      matches.push({
        page: 1,
        relevance: 3,
        title: pdf.name,
        preview: pdf.description.substring(0, 100) + '...',
        matches: [{ text: pdf.description, context: 'description', relevance: 3 }]
      })
    }
    
    if (pdf.keywords) {
      const keywordMatches = pdf.keywords.filter(kw => 
        kw.toLowerCase().includes(keywordLower)
      )
      if (keywordMatches.length > 0) {
        matches.push({
          page: 1,
          relevance: 2,
          title: pdf.name,
          preview: `包含关键词: ${keywordMatches.join(', ')}`,
          matches: keywordMatches.map(text => ({ text, context: 'keyword', relevance: 2 }))
        })
      }
    }
    
    return matches.sort((a, b) => b.relevance - a.relevance)
  }

  // 跳转到下一个搜索结果
  const handleNextResult = () => {
    if (searchResults.length === 0) return
    
    setCurrentSearchIndex(prev => {
      const nextIndex = prev + 1
      return nextIndex >= searchResults.length ? 0 : nextIndex
    })
  }

  // 跳转到上一个搜索结果
  const handlePrevResult = () => {
    if (searchResults.length === 0) return
    
    setCurrentSearchIndex(prev => {
      const prevIndex = prev - 1
      return prevIndex < 0 ? searchResults.length - 1 : prevIndex
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-blue-600" />
              <h1 className="ml-3 text-2xl font-bold text-gray-900">
                电路图PDF智能搜索系统
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <SearchBar onSearch={handleSearch} isLoading={isLoading} />
              
              {searchResults.length > 0 && (
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <button
                    onClick={handlePrevResult}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="上一个结果"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span>
                    {currentSearchIndex + 1} / {searchResults.length}
                  </span>
                  <button
                    onClick={handleNextResult}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="下一个结果"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 主内容区域 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* PDF列表侧边栏 */}
          <div className="lg:w-80 flex-shrink-0">
            <PDFList 
              pdfFiles={pdfFiles}
              selectedPDF={selectedPDF}
              onPDFSelect={handlePDFSelect}
            />
          </div>

          {/* PDF查看器主区域 */}
          <div className="flex-1">
            {/* 搜索结果预览 */}
            <SearchResultsPreview
              searchResults={searchResults}
              currentSearchIndex={currentSearchIndex}
              onResultClick={setCurrentSearchIndex}
            />
            
            {/* PDF查看器 */}
            <div className="min-h-[600px]">
              {selectedPDF ? (
                <PDFViewer
                  pdfFile={selectedPDF}
                  searchResults={searchResults}
                  currentSearchIndex={currentSearchIndex}
                  onSearchResultChange={setCurrentSearchIndex}
                />
              ) : (
                <div className="flex items-center justify-center h-full bg-white rounded-lg border border-gray-200">
                  <div className="text-center text-gray-500">
                    <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg">请选择一个PDF文件开始浏览</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* 加载状态 */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg flex items-center space-x-3">
            <div className="loading-spinner"></div>
            <span className="text-gray-700">正在搜索中...</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
