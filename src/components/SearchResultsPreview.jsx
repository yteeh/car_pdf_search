import React from 'react'
import { FileText, ChevronRight } from 'lucide-react'

const SearchResultsPreview = ({ searchResults, currentSearchIndex, onResultClick }) => {
  if (!searchResults || searchResults.length === 0) {
    return null
  }

  // 只显示前10个最相关的结果
  const topResults = searchResults.slice(0, 10)

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-4">
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <FileText className="h-5 w-5 mr-2 text-blue-600" />
          搜索结果预览 (前{topResults.length}个最相关页面)
        </h3>
      </div>
      
      <div className="max-h-64 overflow-y-auto">
        {topResults.map((result, index) => (
          <div
            key={index}
            className={`p-4 border-b border-gray-100 last:border-b-0 cursor-pointer hover:bg-blue-50 transition-colors ${
              index === currentSearchIndex ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''
            }`}
            onClick={() => onResultClick(index)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-1">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    第 {result.page} 页
                  </span>
                </div>
                
                <h4 className="font-medium text-gray-900 mb-1 line-clamp-1">
                  {result.title || `第${result.page}页`}
                </h4>
                
                <p className="text-sm text-gray-600 line-clamp-2">
                  {result.preview || '暂无预览内容'}
                </p>
                
                {result.matches && result.matches.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {result.matches.slice(0, 3).map((match, matchIndex) => (
                      <span
                        key={matchIndex}
                        className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800"
                      >
                        {match.text}
                      </span>
                    ))}
                    {result.matches.length > 3 && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                        +{result.matches.length - 3}更多
                      </span>
                    )}
                  </div>
                )}
              </div>
              
              <ChevronRight className="h-4 w-4 text-gray-400 ml-2 flex-shrink-0" />
            </div>
          </div>
        ))}
      </div>
      
      {searchResults.length > 10 && (
        <div className="px-4 py-2 bg-gray-50 text-center text-sm text-gray-500">
          还有 {searchResults.length - 10} 个结果未显示
        </div>
      )}
    </div>
  )
}

export default SearchResultsPreview
