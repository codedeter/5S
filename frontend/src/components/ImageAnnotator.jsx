import { useState, useRef, useEffect } from 'react'
import './ImageAnnotator.css'

// 创建Web Worker处理图片标注
const createWorker = () => {
  const workerCode = `
    self.onmessage = function(e) {
      const { type, data } = e.data;
      switch(type) {
        case 'DRAW_ANNOTATIONS':
          // 模拟标注绘制计算
          const result = {
            success: true,
            annotations: data.annotations
          };
          self.postMessage(result);
          break;
        default:
          break;
      }
    };
  `;
  
  const blob = new Blob([workerCode], { type: 'application/javascript' });
  return new Worker(URL.createObjectURL(blob));
};

function ImageAnnotator({ image, onAnnotate }) {
  const [annotations, setAnnotations] = useState([])
  const [currentAnnotation, setCurrentAnnotation] = useState(null)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const workerRef = useRef(null)

  // 初始化Worker
  useEffect(() => {
    workerRef.current = createWorker();
    
    workerRef.current.onmessage = (e) => {
      const { success, annotations: newAnnotations } = e.data;
      if (success) {
        setLoading(false);
      }
    };
    
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  // 初始化Canvas
  useEffect(() => {
    if (image && canvasRef.current) {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      
      // 加载图片
      const img = new Image()
      img.onload = () => {
        // 调整Canvas大小以适应容器
        const container = containerRef.current;
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        const imgRatio = img.width / img.height;
        const containerRatio = containerWidth / containerHeight;
        
        let canvasWidth, canvasHeight;
        if (imgRatio > containerRatio) {
          canvasWidth = containerWidth;
          canvasHeight = canvasWidth / imgRatio;
        } else {
          canvasHeight = containerHeight;
          canvasWidth = canvasHeight * imgRatio;
        }
        
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
      }
      img.src = URL.createObjectURL(image)
    }
  }, [image])

  // 绘制标注
  useEffect(() => {
    if (canvasRef.current && image) {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      
      // 清空画布
      const img = new Image()
      img.onload = () => {
        // 调整Canvas大小以适应容器
        const container = containerRef.current;
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        const imgRatio = img.width / img.height;
        const containerRatio = containerWidth / containerHeight;
        
        let canvasWidth, canvasHeight;
        if (imgRatio > containerRatio) {
          canvasWidth = containerWidth;
          canvasHeight = canvasWidth / imgRatio;
        } else {
          canvasHeight = containerHeight;
          canvasWidth = canvasHeight * imgRatio;
        }
        
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);
        
        // 使用Worker处理标注绘制
        setLoading(true);
        if (workerRef.current) {
          workerRef.current.postMessage({
            type: 'DRAW_ANNOTATIONS',
            data: { annotations }
          });
        }
        
        // 绘制所有标注
        annotations.forEach(annotation => {
          drawAnnotation(ctx, annotation)
        })
        
        // 绘制当前正在创建的标注
        if (currentAnnotation) {
          drawAnnotation(ctx, currentAnnotation)
        }
        
        setLoading(false);
      }
      img.src = URL.createObjectURL(image)
    }
  }, [annotations, currentAnnotation, image])

  // 绘制标注
  const drawAnnotation = (ctx, annotation) => {
    ctx.strokeStyle = '#ff0000'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.strokeRect(
      annotation.x, 
      annotation.y, 
      annotation.width, 
      annotation.height
    )
    ctx.setLineDash([])
    
    // 绘制标注编号
    ctx.fillStyle = '#ff0000'
    ctx.font = '14px Arial'
    ctx.fillText(
      annotations.indexOf(annotation) + 1, 
      annotation.x - 15, 
      annotation.y - 5
    )
  }

  // 处理鼠标按下
  const handleMouseDown = (e) => {
    if (!image) return
    
    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    setCurrentAnnotation({
      x,
      y,
      width: 0,
      height: 0,
      comment: ''
    })
  }

  // 处理鼠标移动
  const handleMouseMove = (e) => {
    if (!currentAnnotation) return
    
    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    setCurrentAnnotation(prev => ({
      ...prev,
      width: x - prev.x,
      height: y - prev.y
    }))
  }

  // 处理鼠标释放
  const handleMouseUp = () => {
    if (currentAnnotation) {
      // 确保宽高为正
      const annotation = {
        ...currentAnnotation,
        x: currentAnnotation.width < 0 ? currentAnnotation.x + currentAnnotation.width : currentAnnotation.x,
        y: currentAnnotation.height < 0 ? currentAnnotation.y + currentAnnotation.height : currentAnnotation.y,
        width: Math.abs(currentAnnotation.width),
        height: Math.abs(currentAnnotation.height),
        comment: comment
      }
      
      // 只添加有效的标注
      if (annotation.width > 10 && annotation.height > 10) {
        setAnnotations(prev => [...prev, annotation])
        setComment('')
      }
      
      setCurrentAnnotation(null)
    }
  }

  // 处理标注评论
  const handleAnnotationComment = (index, newComment) => {
    setAnnotations(prev => prev.map((annotation, i) => 
      i === index ? { ...annotation, comment: newComment } : annotation
    ))
  }

  // 处理删除标注
  const handleDeleteAnnotation = (index) => {
    setAnnotations(prev => prev.filter((_, i) => i !== index))
  }

  // 完成标注
  const handleComplete = () => {
    onAnnotate(annotations)
  }

  return (
    <div className="image-annotator">
      <div className="annotator-container" ref={containerRef}>
        {loading && <div className="loading-overlay">处理中...</div>}
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="annotation-canvas"
        />
      </div>
      
      {currentAnnotation && (
        <div className="annotation-form">
          <h3>添加标注</h3>
          <input
            type="text"
            placeholder="添加评论..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>
      )}
      
      {annotations.length > 0 && (
        <div className="annotations-list">
          <h3>标注列表</h3>
          {annotations.map((annotation, index) => (
            <div key={index} className="annotation-item">
              <div className="annotation-header">
                <span>标注 {index + 1}</span>
                <button 
                  className="delete-annotation"
                  onClick={() => handleDeleteAnnotation(index)}
                >
                  删除
                </button>
              </div>
              <input
                type="text"
                value={annotation.comment}
                onChange={(e) => handleAnnotationComment(index, e.target.value)}
                placeholder="添加评论..."
              />
            </div>
          ))}
        </div>
      )}
      
      <div className="annotator-actions">
        <button onClick={handleComplete} className="complete-button" disabled={loading}>
          {loading ? '处理中...' : '完成标注'}
        </button>
      </div>
    </div>
  )
}

export default ImageAnnotator