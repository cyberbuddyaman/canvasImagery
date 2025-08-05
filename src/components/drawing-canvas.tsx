"use client";

import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';

type Point = { x: number; y: number };
type Stroke = {
    points: Point[];
    color: string;
    lineWidth: number;
    tool: 'pen' | 'eraser';
};

interface DrawingCanvasProps {
  tool: 'pen' | 'eraser';
  color: string;
  lineWidth: number;
}

export interface DrawingCanvasRef {
  clearCanvas: () => void;
  getCanvasDataURL: () => string | null;
  undo: () => void;
}

const DrawingCanvas = forwardRef<DrawingCanvasRef, DrawingCanvasProps>(
  ({ tool, color, lineWidth }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [history, setHistory] = useState<Stroke[]>([]);
    const [currentStroke, setCurrentStroke] = useState<Stroke | null>(null);

    const getCoords = (event: MouseEvent | TouchEvent): Point | null => {
        const canvas = canvasRef.current;
        if (!canvas) return null;

        const rect = canvas.getBoundingClientRect();
        if (event instanceof MouseEvent) {
            return { x: event.clientX - rect.left, y: event.clientY - rect.top };
        }
        if (event.touches && event.touches.length > 0) {
            return { x: event.touches[0].clientX - rect.left, y: event.touches[0].clientY - rect.top };
        }
        return null;
    };
    
    const redrawCanvas = (strokes: Stroke[]) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      strokes.forEach(stroke => {
        ctx.beginPath();
        ctx.strokeStyle = stroke.tool === 'pen' ? stroke.color : '#FFFFFF';
        ctx.lineWidth = stroke.lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if(stroke.tool === 'eraser') {
            ctx.globalCompositeOperation = 'destination-out';
        } else {
            ctx.globalCompositeOperation = 'source-over';
        }

        stroke.points.forEach((point, index) => {
            if(index === 0) ctx.moveTo(point.x, point.y);
            else ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
      });
      ctx.globalCompositeOperation = 'source-over';
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        const parent = canvas?.parentElement;
        if (canvas && parent) {
            canvas.width = parent.offsetWidth;
            canvas.height = parent.offsetHeight;
            redrawCanvas(history);
        }
    }, [history]);
    
    useEffect(() => {
        redrawCanvas(history);
    }, [history]);


    const startDrawing = (event: React.MouseEvent | React.TouchEvent) => {
        event.preventDefault();
        const coords = getCoords(event.nativeEvent);
        if (!coords) return;
        
        setIsDrawing(true);
        const newStroke: Stroke = { points: [coords], color, lineWidth, tool };
        setCurrentStroke(newStroke);
    };
    
    const draw = (event: React.MouseEvent | React.TouchEvent) => {
      if (!isDrawing) return;
      event.preventDefault();
      const coords = getCoords(event.nativeEvent);
      if (!coords || !currentStroke) return;

      const newPoints = [...currentStroke.points, coords];
      const updatedStroke = { ...currentStroke, points: newPoints };
      setCurrentStroke(updatedStroke);
      
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!ctx) return;

      redrawCanvas([...history, updatedStroke]);
    };

    const stopDrawing = () => {
        if (!isDrawing || !currentStroke) return;
        setIsDrawing(false);
        if(currentStroke.points.length > 1) {
            setHistory(prev => [...prev, currentStroke]);
        }
        setCurrentStroke(null);
    };

    useImperativeHandle(ref, () => ({
      clearCanvas: () => {
        setHistory([]);
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (canvas && ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      },
      getCanvasDataURL: () => {
        if (history.length === 0) return null;
        const canvas = canvasRef.current;
        if (!canvas) return null;

        const bgCanvas = document.createElement('canvas');
        bgCanvas.width = canvas.width;
        bgCanvas.height = canvas.height;
        const bgCtx = bgCanvas.getContext('2d');
        if(!bgCtx) return null;
        
        bgCtx.fillStyle = 'white';
        bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
        bgCtx.drawImage(canvas, 0, 0);

        return bgCanvas.toDataURL('image/png');
      },
      undo: () => {
        setHistory(prev => {
            const newHistory = prev.slice(0, -1);
            redrawCanvas(newHistory);
            return newHistory;
        });
      },
    }));

    return (
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        className="w-full h-full cursor-crosshair"
      />
    );
  }
);

DrawingCanvas.displayName = 'DrawingCanvas';

export default DrawingCanvas;
