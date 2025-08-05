"use client";

import * as React from "react";
import { Eraser, Pen, Palette, Undo, Trash2, Sparkles, Download, LoaderCircle, Settings } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

import DrawingCanvas from "@/components/drawing-canvas";
import type { DrawingCanvasRef } from "@/components/drawing-canvas";
import { handleGenerateImage, handleSuggestPrompt } from "@/app/actions";
import { Logo } from "@/components/icons";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Home() {
  const { toast } = useToast();
  const [tool, setTool] = React.useState<"pen" | "eraser">("pen");
  const [color, setColor] = React.useState("#000000");
  const [lineWidth, setLineWidth] = React.useState(5);
  const [prompt, setPrompt] = React.useState("");
  const [generatedImage, setGeneratedImage] = React.useState<string | null>(null);

  const [isSuggesting, startSuggestionTransition] = React.useTransition();
  const [isGenerating, startGenerationTransition] = React.useTransition();
  const isLoading = isSuggesting || isGenerating;

  const canvasRef = React.useRef<DrawingCanvasRef>(null);

  const onSuggestPrompt = () => {
    const dataUrl = canvasRef.current?.getCanvasDataURL();
    if (!dataUrl) {
      toast({
        variant: "destructive",
        title: "Canvas is empty",
        description: "Please draw something before suggesting a prompt.",
      });
      return;
    }
    startSuggestionTransition(async () => {
      const result = await handleSuggestPrompt(dataUrl);
      if (result.error) {
        toast({
          variant: "destructive",
          title: "Error suggesting prompt",
          description: result.error,
        });
      } else if (result.prompt) {
        setPrompt(result.prompt);
        toast({
          title: "Prompt suggested!",
          description: "We've created a prompt based on your sketch.",
        });
      }
    });
  };

  const onGenerateImage = () => {
    const dataUrl = canvasRef.current?.getCanvasDataURL();
    if (!dataUrl) {
      toast({
        variant: "destructive",
        title: "Canvas is empty",
        description: "Please draw something before generating an image.",
      });
      return;
    }
    if (!prompt) {
      toast({
        variant: "destructive",
        title: "Prompt is empty",
        description: "Please provide a prompt to guide the AI.",
      });
      return;
    }

    startGenerationTransition(async () => {
      setGeneratedImage(null);
      const result = await handleGenerateImage(dataUrl, prompt);
      if (result.error) {
        toast({
          variant: "destructive",
          title: "Error generating image",
          description: result.error,
        });
      } else if (result.photoDataUri) {
        setGeneratedImage(result.photoDataUri);
      }
    });
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement("a");
    link.href = generatedImage;
    link.download = `sketch-ai-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <TooltipProvider>
      <div className="flex flex-col min-h-screen bg-background">
        <header className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-4">
            <Logo className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-headline text-foreground">SketchAI</h1>
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Settings">
                <Settings className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle className="font-headline">Settings</SheetTitle>
              </SheetHeader>
              <div className="grid gap-6 py-6">
                 <p className="text-sm text-muted-foreground">Advanced customization options are coming soon!</p>
                <div className="grid gap-3">
                  <Label htmlFor="style">Style</Label>
                  <Select disabled>
                    <SelectTrigger id="style">
                      <SelectValue placeholder="Photorealistic" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="photorealistic">Photorealistic</SelectItem>
                      <SelectItem value="cartoon">Cartoon</SelectItem>
                      <SelectItem value="watercolor">Watercolor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-3">
                  <Label>Resolution</Label>
                  <RadioGroup defaultValue="1024" disabled>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="512" id="r1" />
                      <Label htmlFor="r1">512x512</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="1024" id="r2" />
                      <Label htmlFor="r2">1024x1024</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </header>
        <main className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
          {/* Left Panel */}
          <div className="flex flex-col gap-4">
            <Card className="w-full">
              <CardContent className="p-2 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 border-r pr-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant={tool === 'pen' ? 'secondary' : 'ghost'} size="icon" onClick={() => setTool('pen')} aria-label="Pen tool">
                        <Pen className="w-5 h-5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Pen</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                       <Button variant={tool === 'eraser' ? 'secondary' : 'ghost'} size="icon" onClick={() => setTool('eraser')} aria-label="Eraser tool">
                        <Eraser className="w-5 h-5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Eraser</TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex items-center gap-2 border-r px-2">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="relative">
                                <Palette className="absolute left-2 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none" />
                                <input
                                    type="color"
                                    value={color}
                                    onChange={(e) => setColor(e.target.value)}
                                    className="w-12 h-9 p-0 pl-8 bg-transparent border-none cursor-pointer"
                                    aria-label="Color picker"
                                    />
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>Color</TooltipContent>
                    </Tooltip>

                    <div className="flex items-center gap-2 w-32">
                        <Slider value={[lineWidth]} onValueChange={(value) => setLineWidth(value[0])} min={1} max={50} step={1} aria-label="Line width"/>
                    </div>
                </div>

                <div className="flex items-center gap-2 pl-2">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => canvasRef.current?.undo()} aria-label="Undo last stroke">
                                <Undo className="w-5 h-5" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Undo</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => canvasRef.current?.clearCanvas()} aria-label="Clear canvas">
                                <Trash2 className="w-5 h-5" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Clear</TooltipContent>
                    </Tooltip>
                </div>

              </CardContent>
            </Card>
            <div className="aspect-square w-full bg-white rounded-lg shadow-md overflow-hidden border">
              <DrawingCanvas
                ref={canvasRef}
                tool={tool}
                color={color}
                lineWidth={lineWidth}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="prompt" className="font-headline text-lg">Prompt</Label>
              <Textarea
                id="prompt"
                placeholder="e.g., a photorealistic image of a cat wearing a wizard hat"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                className="bg-white"
              />
               <div className="flex flex-col sm:flex-row gap-2">
                 <Button onClick={onSuggestPrompt} disabled={isLoading} variant="outline" className="w-full">
                  {isSuggesting ? <LoaderCircle className="animate-spin mr-2"/> : <Sparkles className="mr-2 h-4 w-4" />}
                  Suggest Prompt
                 </Button>
                 <Button onClick={onGenerateImage} disabled={isLoading} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                  {isGenerating ? <LoaderCircle className="animate-spin mr-2"/> : <Sparkles className="mr-2 h-4 w-4" />}
                  Generate
                </Button>
              </div>
            </div>
          </div>
          {/* Right Panel */}
          <div className="flex flex-col gap-4">
            <h2 className="font-headline text-lg text-center">Generated Image</h2>
            <div className="aspect-square w-full bg-white rounded-lg shadow-md overflow-hidden border flex items-center justify-center relative">
              {isGenerating && (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                  <Skeleton className="w-[95%] h-[95%] rounded-md" />
                </div>
              )}
              {!isGenerating && generatedImage && (
                <>
                  <Image src={generatedImage} alt={prompt || "Generated from sketch"} layout="fill" objectFit="contain" data-ai-hint="abstract art"/>
                  <Button onClick={handleDownload} className="absolute bottom-4 right-4 bg-primary/80 backdrop-blur-sm hover:bg-primary" aria-label="Download image">
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                </>
              )}
              {!isGenerating && !generatedImage && (
                <div className="text-center text-muted-foreground p-4">
                    <Sparkles className="mx-auto h-12 w-12 mb-4"/>
                    <p>Your generated image will appear here.</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
