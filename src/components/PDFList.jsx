import React from 'react'
import { FileText, CheckCircle } from 'lucide-react'

const PDFList = ({ pdfFiles, selectedPDF, onPDFSelect }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
          <FileText className="h-5 w-5 mr-2 text-blue-600" />
          PDF文件库
        </h2>
        <p className="text-sm text-gray-600 mt-1">共 {pdfFiles.length} 个文件</p>
      </div>
      
      <div className="divide-y divide-gray-100">
        {pdfFiles.map((pdf) => (
          <div
            key={pdf.id}
            className={`p-4 cursor-pointer transition-colors hover:bg-blue-50 ${
              selectedPDF?.id === pdf.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
            }`}
            onClick={() => onPDFSelect(pdf)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center">
                  <FileText className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                  <h3 className="text-sm font-medium text-gray-900 truncate">
                    {pdf.name}
                  </h3>
                  {selectedPDF?.id === pdf.id && (
                    <CheckCircle className="h-4 w-4 text-blue-600 ml-1 flex-shrink-0" />
                  )}
                </div>
                
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                  {pdf.description}
                </p>
                
                <div className="flex items-center mt-2 text-xs text-gray-500">
                  <span className="bg-gray-100 px-2 py-1 rounded">
                    {pdf.size}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
    </div>
  )
}

export default PDFList
