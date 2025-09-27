import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3003

// 中间件
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, '../public')))

// 同义词映射
const synonyms = {
  "油门踏板": ["APS", "加速踏板", "油门传感器"],
  "挂车控制模块": ["拖车控制单元", "挂车ECU", "拖车模块"],
  "ECU": ["发动机控制单元", "ECM", "PCM"],
  "ABS": ["防抱死系统", "防锁死刹车系统"],
  "ESP": ["电子稳定程序", "车身稳定系统", "ESC"]
}

// 存储PDF文本索引的缓存
const pdfTextIndex = new Map()

// 获取PDF文件列表
app.get('/api/pdfs', (req, res) => {
  const pdfsDir = path.join(__dirname, '../public/pdfs')
  
  try {
    const files = fs.readdirSync(pdfsDir)
    const pdfFiles = files.filter(file => file.endsWith('.pdf')).map((file, index) => {
      const filePath = `/pdfs/${file}`
      const fullPath = path.join(pdfsDir, file)
      const stats = fs.statSync(fullPath)
      
      return {
        id: index + 1,
        name: file.replace('.pdf', ''),
        path: filePath,
        description: `汽车电路图文档 - ${file}`,
        size: `${(stats.size / (1024 * 1024)).toFixed(1)} MB`,
        pages: '待检测'
      }
    })
    
    res.json(pdfFiles)
  } catch (error) {
    console.error('获取PDF列表错误:', error)
    res.status(500).json({ error: '无法获取PDF文件列表' })
  }
})

// 从JSON文件读取已提取的文本内容
async function loadExtractedText(pdfPath) {
  try {
    // 构建对应的JSON文件路径
    const pdfFileName = path.basename(pdfPath, '.pdf')
    const jsonFileName = `${pdfFileName}_extracted.json`
    const jsonFilePath = path.join(__dirname, '../public/pdfs', jsonFileName)
    
    // 检查JSON文件是否存在
    if (!fs.existsSync(jsonFilePath)) {
      // 列出PDF目录中的所有文件，查找匹配的JSON文件
      const pdfsDir = path.join(__dirname, '../public/pdfs')
      const files = fs.readdirSync(pdfsDir)
      const jsonFiles = files.filter(file => file.endsWith('_extracted.json'))
      
      // 尝试查找与PDF文件名匹配的JSON文件（忽略编码差异）
      const matchingJsonFile = jsonFiles.find(file => 
        file.replace('_extracted.json', '') === pdfFileName ||
        decodeURIComponent(file.replace('_extracted.json', '')) === pdfFileName
      )
      
      if (matchingJsonFile) {
        const actualJsonPath = path.join(pdfsDir, matchingJsonFile)
        const jsonData = JSON.parse(fs.readFileSync(actualJsonPath, 'utf8'))
        
        // 转换为与之前兼容的格式
        const pageTexts = jsonData.pages.map(pageData => ({
          page: pageData.page_number,
          content: pageData.text_preview || pageData.title || '',
          titles: [pageData.title].filter(Boolean),
          labels: pageData.tags || [],
          wordCount: (pageData.text_preview || '').split(/\s+/).length
        }))
        
        return pageTexts
      } else {
        throw new Error(`对应的JSON文件不存在: ${jsonFilePath}`)
      }
    }
    
    // 读取JSON文件
    const jsonData = JSON.parse(fs.readFileSync(jsonFilePath, 'utf8'))
    
    // 转换为与之前兼容的格式
    const pageTexts = jsonData.pages.map(pageData => ({
      page: pageData.page_number,
      content: pageData.text_preview || pageData.title || '',
      titles: [pageData.title].filter(Boolean),
      labels: pageData.tags || [],
      wordCount: (pageData.text_preview || '').split(/\s+/).length
    }))
    
    return pageTexts
    
  } catch (error) {
    console.error('JSON文件读取错误:', error)
    throw new Error('JSON文件读取失败: ' + error.message)
  }
}

// PDF搜索接口
app.post('/api/search', async (req, res) => {
  const { keyword, pdfPath } = req.body
  
  if (!keyword || !pdfPath) {
    return res.status(400).json({ error: '关键词和PDF路径不能为空' })
  }

  try {
    // 检查是否已有该PDF的文本索引
    if (!pdfTextIndex.has(pdfPath)) {
      // 从JSON文件加载已提取的文本
      const pageTexts = await loadExtractedText(pdfPath)
      pdfTextIndex.set(pdfPath, pageTexts)
    }
    
    const pageTexts = pdfTextIndex.get(pdfPath)
    
    // 扩展同义词搜索
    const searchTerms = [keyword.toLowerCase()]
    Object.entries(synonyms).forEach(([mainTerm, synonymsList]) => {
      if (mainTerm.toLowerCase().includes(keyword.toLowerCase()) || 
          synonymsList.some(syn => syn.toLowerCase().includes(keyword.toLowerCase()))) {
        searchTerms.push(mainTerm.toLowerCase(), ...synonymsList.map(s => s.toLowerCase()))
      }
    })

    // 去重
    const uniqueTerms = [...new Set(searchTerms)]

    // 搜索匹配的页面
    const results = []
    
    pageTexts.forEach(pageData => {
      let pageRelevance = 0
      const matches = []
      
      uniqueTerms.forEach(term => {
        // 在标题中匹配（最高权重）
        const titleMatches = pageData.titles.filter(title => 
          title.toLowerCase().includes(term)
        )
        if (titleMatches.length > 0) {
          pageRelevance += 3 * titleMatches.length
          matches.push(...titleMatches.map(text => ({
            text,
            context: 'title',
            relevance: 3
          })))
        }
        
        // 在标签中匹配（中等权重）
        const labelMatches = pageData.labels.filter(label => 
          label.toLowerCase().includes(term)
        )
        if (labelMatches.length > 0) {
          pageRelevance += 2 * labelMatches.length
          matches.push(...labelMatches.map(text => ({
            text,
            context: 'label',
            relevance: 2
          })))
        }
        
        // 在内容中匹配（基础权重）
        if (pageData.content.toLowerCase().includes(term)) {
          pageRelevance += 1
          // 提取匹配的上下文片段
          const contentIndex = pageData.content.toLowerCase().indexOf(term)
          const contextStart = Math.max(0, contentIndex - 20)
          const contextEnd = Math.min(pageData.content.length, contentIndex + term.length + 20)
          const contextText = pageData.content.substring(contextStart, contextEnd)
          
          matches.push({
            text: contextText,
            context: 'content',
            relevance: 1
          })
        }
      })
      
      if (pageRelevance > 0) {
        results.push({
          page: pageData.page,
          relevance: pageRelevance,
          matches: matches.sort((a, b) => b.relevance - a.relevance),
          preview: pageData.content.substring(0, 100) + '...',
          title: pageData.titles[0] || `第${pageData.page}页`
        })
      }
    })

    // 按相关度排序，取前10个结果
    const sortedResults = results.sort((a, b) => b.relevance - a.relevance).slice(0, 10)

    res.json({
      keyword,
      synonyms: uniqueTerms.filter(term => term !== keyword.toLowerCase()),
      results: sortedResults,
      totalMatches: results.length
    })

  } catch (error) {
    console.error('搜索错误:', error)
    res.status(500).json({ error: '搜索处理失败: ' + error.message })
  }
})

// PDF文本加载接口（从JSON文件加载已提取的文本）
app.post('/api/load-text', async (req, res) => {
  const { pdfPath } = req.body
  
  try {
    const pageTexts = await loadExtractedText(pdfPath)
    
    res.json({
      success: true,
      pages: pageTexts.length,
      pageTexts: pageTexts.map(pt => ({
        page: pt.page,
        title: pt.titles[0] || '',
        preview: pt.content.substring(0, 150) + '...',
        wordCount: pt.wordCount
      })),
      loadedAt: new Date().toISOString()
    })
  } catch (error) {
    console.error('文本加载错误:', error)
    res.status(500).json({ error: '文本加载失败: ' + error.message })
  }
})

// 健康检查接口
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  })
})

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 后端服务器运行在 http://localhost:${PORT}`)
  console.log(`📚 PDF文件服务已启动`)
  console.log(`🔍 搜索服务已就绪`)
})

export default app
