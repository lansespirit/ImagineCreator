'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, Grid3X3, Grid2X2, Heart, Download, Share2, Eye } from 'lucide-react';
import { OpenAIModel, ImageSize, ImageQuality, ImageStyle } from '@imagine-creator/shared/client';

interface GalleryImage {
  id: string;
  url: string;
  prompt: string;
  revisedPrompt?: string;
  settings: {
    model: OpenAIModel;
    size: ImageSize;
    quality: ImageQuality;
    style: ImageStyle;
  };
  createdAt: Date;
  isLiked: boolean;
  views: number;
  downloads: number;
  isPublic: boolean;
  user: {
    id: string;
    username: string;
    avatar?: string;
  };
}

type SortBy = 'newest' | 'oldest' | 'most_liked' | 'most_viewed';
type GridSize = 'small' | 'medium' | 'large';

export default function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [filteredImages, setFilteredImages] = useState<GalleryImage[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModel, setSelectedModel] = useState<OpenAIModel | 'all'>('all');
  const [selectedStyle, setSelectedStyle] = useState<ImageStyle | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortBy>('newest');
  const [gridSize, setGridSize] = useState<GridSize>('medium');
  const [isLoading, setIsLoading] = useState(true);

  // Mock data - replace with actual API call
  useEffect(() => {
    const mockImages: GalleryImage[] = [
      {
        id: '1',
        url: '/placeholder-image.jpg',
        prompt:
          'A majestic mountain landscape at sunrise with golden light reflecting on a crystal-clear lake',
        revisedPrompt:
          'A breathtaking mountain landscape during sunrise, featuring golden sunlight casting warm reflections across a pristine, crystal-clear alpine lake, with snow-capped peaks in the background',
        settings: {
          model: OpenAIModel.DALL_E_3,
          size: ImageSize.LANDSCAPE,
          quality: ImageQuality.HD,
          style: ImageStyle.NATURAL,
        },
        createdAt: new Date('2024-01-15'),
        isLiked: true,
        views: 1247,
        downloads: 89,
        isPublic: true,
        user: {
          id: 'user1',
          username: 'nature_lover',
          avatar: '/placeholder-avatar.jpg',
        },
      },
      {
        id: '2',
        url: '/placeholder-image.jpg',
        prompt: 'Futuristic cyberpunk cityscape with neon lights and flying cars',
        settings: {
          model: OpenAIModel.DALL_E_3,
          size: ImageSize.LARGE,
          quality: ImageQuality.HD,
          style: ImageStyle.VIVID,
        },
        createdAt: new Date('2024-01-14'),
        isLiked: false,
        views: 892,
        downloads: 34,
        isPublic: true,
        user: {
          id: 'user2',
          username: 'cyber_artist',
        },
      },
      // Add more mock images...
    ];

    setTimeout(() => {
      setImages(mockImages);
      setFilteredImages(mockImages);
      setIsLoading(false);
    }, 1000);
  }, []);

  // Filter and sort images
  useEffect(() => {
    let filtered = images.filter(image => {
      const matchesSearch =
        searchQuery === '' ||
        image.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        image.user.username.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesModel = selectedModel === 'all' || image.settings.model === selectedModel;
      const matchesStyle = selectedStyle === 'all' || image.settings.style === selectedStyle;

      return matchesSearch && matchesModel && matchesStyle;
    });

    // Sort images
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return b.createdAt.getTime() - a.createdAt.getTime();
        case 'oldest':
          return a.createdAt.getTime() - b.createdAt.getTime();
        case 'most_liked':
          return (b.isLiked ? 1 : 0) - (a.isLiked ? 1 : 0);
        case 'most_viewed':
          return b.views - a.views;
        default:
          return 0;
      }
    });

    setFilteredImages(filtered);
  }, [images, searchQuery, selectedModel, selectedStyle, sortBy]);

  const handleLike = (imageId: string) => {
    setImages(prev =>
      prev.map(img => (img.id === imageId ? { ...img, isLiked: !img.isLiked } : img))
    );
  };

  const handleDownload = (image: GalleryImage) => {
    setImages(prev =>
      prev.map(img => (img.id === image.id ? { ...img, downloads: img.downloads + 1 } : img))
    );

    const link = document.createElement('a');
    link.href = image.url;
    link.download = `gallery-${image.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async (image: GalleryImage) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ImagineCreator Gallery Image',
          text: `Check out this amazing AI-generated image: "${image.prompt}"`,
          url: window.location.href,
        });
      } catch (error) {
        console.error('Sharing failed:', error);
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
    }
  };

  const getGridClassName = () => {
    switch (gridSize) {
      case 'small':
        return 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6';
      case 'medium':
        return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4';
      case 'large':
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
      default:
        return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading gallery...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Community Gallery</h1>
          <p className="text-gray-600">
            Discover amazing AI-generated images from our community of creators.
          </p>
        </div>

        {/* Filters and Search */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search images or users..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Filters */}
              <div className="flex gap-2">
                <Select
                  value={selectedModel}
                  onValueChange={(value: string) => setSelectedModel(value as OpenAIModel | 'all')}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Models</SelectItem>
                    <SelectItem value={OpenAIModel.DALL_E_3}>DALL-E 3</SelectItem>
                    <SelectItem value={OpenAIModel.DALL_E_2}>DALL-E 2</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={selectedStyle}
                  onValueChange={(value: string) => setSelectedStyle(value as ImageStyle | 'all')}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Style" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Styles</SelectItem>
                    <SelectItem value={ImageStyle.VIVID}>Vivid</SelectItem>
                    <SelectItem value={ImageStyle.NATURAL}>Natural</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={sortBy}
                  onValueChange={(value: string) => setSortBy(value as SortBy)}
                >
                  <SelectTrigger className="w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="oldest">Oldest</SelectItem>
                    <SelectItem value="most_liked">Most Liked</SelectItem>
                    <SelectItem value="most_viewed">Most Viewed</SelectItem>
                  </SelectContent>
                </Select>

                {/* Grid Size */}
                <div className="flex border rounded-md">
                  <Button
                    variant={gridSize === 'small' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setGridSize('small')}
                    className="rounded-r-none"
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={gridSize === 'medium' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setGridSize('medium')}
                    className="rounded-none border-x"
                  >
                    <Grid2X2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={gridSize === 'large' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setGridSize('large')}
                    className="rounded-l-none"
                  >
                    <Filter className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Info */}
        <div className="mb-6 flex justify-between items-center">
          <p className="text-gray-600">
            {filteredImages.length} {filteredImages.length === 1 ? 'image' : 'images'} found
          </p>
        </div>

        {/* Gallery Grid */}
        {filteredImages.length > 0 ? (
          <div className={`grid gap-6 ${getGridClassName()}`}>
            {filteredImages.map(image => (
              <Card
                key={image.id}
                className="group overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="relative">
                  {/* Image */}
                  <div className="relative aspect-square bg-gray-100 overflow-hidden">
                    <img
                      src={image.url}
                      alt={image.prompt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Overlay with actions */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleLike(image.id)}
                          className={image.isLiked ? 'text-red-600' : ''}
                        >
                          <Heart className={`h-4 w-4 ${image.isLiked ? 'fill-current' : ''}`} />
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => handleDownload(image)}>
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => handleShare(image)}>
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Liked indicator */}
                    {image.isLiked && (
                      <Heart className="absolute top-2 right-2 h-5 w-5 text-red-500 fill-current drop-shadow-lg" />
                    )}
                  </div>

                  {/* Info */}
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      {/* Prompt */}
                      <p className="text-sm text-gray-700 line-clamp-2 leading-relaxed">
                        {image.prompt}
                      </p>

                      {/* Settings */}
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="outline" className="text-xs">
                          {image.settings.model}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {image.settings.style}
                        </Badge>
                      </div>

                      {/* User and Stats */}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          {image.user.avatar && (
                            <img
                              src={image.user.avatar}
                              alt={image.user.username}
                              className="w-4 h-4 rounded-full"
                            />
                          )}
                          <span>@{image.user.username}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {image.views}
                          </span>
                          <span className="flex items-center gap-1">
                            <Download className="h-3 w-3" />
                            {image.downloads}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <div className="text-gray-400 mb-4">
              <Search className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No images found</h3>
            <p className="text-gray-600">
              Try adjusting your search terms or filters to find more images.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
