'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Loader2,
  Sparkles,
  Download,
  Share2,
  RotateCcw,
  Heart,
  Image as ImageIcon,
} from 'lucide-react';
import { OpenAIModel, ImageSize, ImageQuality, ImageStyle } from '@imagine-creator/shared/client';

interface GenerationSettings {
  model: OpenAIModel;
  size: ImageSize;
  quality: ImageQuality;
  style: ImageStyle;
}

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  revisedPrompt?: string;
  settings: GenerationSettings;
  createdAt: Date;
  isLiked: boolean;
}

export default function CreatePage() {
  const [prompt, setPrompt] = useState('');
  const [settings, setSettings] = useState<GenerationSettings>({
    model: OpenAIModel.DALL_E_3,
    size: ImageSize.LARGE,
    quality: ImageQuality.STANDARD,
    style: ImageStyle.VIVID,
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);

  const suggestedPrompts = [
    'A majestic mountain landscape at sunrise, hyper realistic, cinematic lighting',
    'Cute cartoon cat wearing a wizard hat, digital art style, vibrant colors',
    'Abstract geometric pattern in purple and gold, modern design',
    'Vintage steam locomotive in a misty forest, oil painting style',
    'Futuristic cityscape with flying cars, cyberpunk aesthetic',
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    try {
      // API call to generate image
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          ...settings,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate image');
      }

      const result = await response.json();

      const newImage: GeneratedImage = {
        id: result.id || Date.now().toString(),
        url: result.imageUrl || '/placeholder-image.jpg',
        prompt: prompt.trim(),
        revisedPrompt: result.revisedPrompt,
        settings: { ...settings },
        createdAt: new Date(),
        isLiked: false,
      };

      setGeneratedImages(prev => [newImage, ...prev]);
      setSelectedImage(newImage);
    } catch (error) {
      console.error('Generation failed:', error);
      // Handle error (show toast, etc.)
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLike = (imageId: string) => {
    setGeneratedImages(prev =>
      prev.map(img => (img.id === imageId ? { ...img, isLiked: !img.isLiked } : img))
    );
    if (selectedImage?.id === imageId) {
      setSelectedImage(prev => (prev ? { ...prev, isLiked: !prev.isLiked } : null));
    }
  };

  const handleDownload = (image: GeneratedImage) => {
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `imagine-creator-${image.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async (image: GeneratedImage) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ImagineCreator Generated Image',
          text: `Check out this AI-generated image: "${image.prompt}"`,
          url: window.location.href,
        });
      } catch (error) {
        console.error('Sharing failed:', error);
      }
    } else {
      // Fallback: copy URL to clipboard
      await navigator.clipboard.writeText(window.location.href);
      // Show toast notification
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Generation Panel */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-purple-600" />
                  Create Your Image
                </CardTitle>
                <CardDescription>
                  Describe what you want to see and let AI bring it to life.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Prompt Input */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Describe your image
                  </label>
                  <Textarea
                    placeholder="A serene mountain lake at sunset with reflections..."
                    value={prompt}
                    onChange={e => setPrompt(e.target.value)}
                    rows={4}
                    className="resize-none"
                  />
                </div>

                {/* Suggested Prompts */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Quick ideas
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {suggestedPrompts.slice(0, 3).map((suggestion, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="cursor-pointer hover:bg-purple-50 text-xs"
                        onClick={() => setPrompt(suggestion)}
                      >
                        {suggestion.split(',')[0]}...
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Settings */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Model</label>
                    <Select
                      value={settings.model}
                      onValueChange={(value: string) =>
                        setSettings(prev => ({ ...prev, model: value as OpenAIModel }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={OpenAIModel.DALL_E_3}>DALL-E 3</SelectItem>
                        <SelectItem value={OpenAIModel.DALL_E_2}>DALL-E 2</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Size</label>
                    <Select
                      value={settings.size}
                      onValueChange={(value: string) =>
                        setSettings(prev => ({ ...prev, size: value as ImageSize }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={ImageSize.SMALL}>256×256</SelectItem>
                        <SelectItem value={ImageSize.MEDIUM}>512×512</SelectItem>
                        <SelectItem value={ImageSize.LARGE}>1024×1024</SelectItem>
                        <SelectItem value={ImageSize.PORTRAIT}>1024×1792</SelectItem>
                        <SelectItem value={ImageSize.LANDSCAPE}>1792×1024</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Quality</label>
                    <Select
                      value={settings.quality}
                      onValueChange={(value: string) =>
                        setSettings(prev => ({ ...prev, quality: value as ImageQuality }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={ImageQuality.STANDARD}>Standard</SelectItem>
                        <SelectItem value={ImageQuality.HD}>HD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Style</label>
                    <Select
                      value={settings.style}
                      onValueChange={(value: string) =>
                        setSettings(prev => ({ ...prev, style: value as ImageStyle }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={ImageStyle.VIVID}>Vivid</SelectItem>
                        <SelectItem value={ImageStyle.NATURAL}>Natural</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Generate Button */}
                <Button
                  onClick={handleGenerate}
                  disabled={!prompt.trim() || isGenerating}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Image
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Main Display Area */}
          <div className="lg:col-span-2">
            {selectedImage ? (
              <Card className="h-fit">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Image Display */}
                    <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={selectedImage.url}
                        alt={selectedImage.prompt}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    {/* Image Info */}
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 mb-1">Generated Image</h3>
                          <p className="text-sm text-gray-600">{selectedImage.prompt}</p>
                          {selectedImage.revisedPrompt &&
                            selectedImage.revisedPrompt !== selectedImage.prompt && (
                              <p className="text-xs text-gray-500 mt-1">
                                <strong>Revised:</strong> {selectedImage.revisedPrompt}
                              </p>
                            )}
                        </div>
                      </div>

                      {/* Settings Info */}
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">{selectedImage.settings.model}</Badge>
                        <Badge variant="outline">{selectedImage.settings.size}</Badge>
                        <Badge variant="outline">{selectedImage.settings.quality}</Badge>
                        <Badge variant="outline">{selectedImage.settings.style}</Badge>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleLike(selectedImage.id)}
                          className={
                            selectedImage.isLiked ? 'text-red-600 border-red-200 bg-red-50' : ''
                          }
                        >
                          <Heart
                            className={`h-4 w-4 mr-2 ${selectedImage.isLiked ? 'fill-current' : ''}`}
                          />
                          {selectedImage.isLiked ? 'Liked' : 'Like'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownload(selectedImage)}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleShare(selectedImage)}
                        >
                          <Share2 className="h-4 w-4 mr-2" />
                          Share
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPrompt(selectedImage.prompt)}
                        >
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Recreate
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="h-96 flex items-center justify-center">
                <CardContent className="text-center">
                  <ImageIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Create?</h3>
                  <p className="text-gray-600">Enter a prompt and generate your first AI image.</p>
                </CardContent>
              </Card>
            )}

            {/* Generated Images History */}
            {generatedImages.length > 0 && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Your Creations</CardTitle>
                  <CardDescription>Click on any image to view it in detail.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {generatedImages.map(image => (
                      <div
                        key={image.id}
                        className={`relative aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer border-2 transition-colors ${
                          selectedImage?.id === image.id
                            ? 'border-purple-500'
                            : 'border-transparent hover:border-gray-300'
                        }`}
                        onClick={() => setSelectedImage(image)}
                      >
                        <img
                          src={image.url}
                          alt={image.prompt}
                          className="w-full h-full object-cover"
                        />
                        {image.isLiked && (
                          <Heart className="absolute top-2 right-2 h-4 w-4 text-red-500 fill-current" />
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
