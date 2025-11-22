'use client';

import { Copy, Heart, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Link, useRouter } from '@/core/i18n/navigation';
import type { PromptTemplate } from '@/shared/models/prompt_template';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/shared/components/ui/card';

interface PromptLibraryContentProps {
  templatesByCategory: Record<string, PromptTemplate[]>;
  categories: { value: string; label: string; icon: string }[];
  initialCategory?: string;
}

export function PromptLibraryContent({
  templatesByCategory,
  categories,
  initialCategory,
}: PromptLibraryContentProps) {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialCategory || null
  );

  // Get templates to display
  const getDisplayTemplates = () => {
    if (selectedCategory && templatesByCategory[selectedCategory]) {
      return { [selectedCategory]: templatesByCategory[selectedCategory] };
    }
    return templatesByCategory;
  };

  const displayTemplates = getDisplayTemplates();

  const handleCopyPrompt = async (prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      toast.success('Prompt copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy prompt');
    }
  };

  const handleUsePrompt = (prompt: string) => {
    const encodedPrompt = encodeURIComponent(prompt);
    router.push(`/nano-banana-pro?prompt=${encodedPrompt}`);
  };

  const getCategoryInfo = (categoryValue: string) => {
    return categories.find((c) => c.value === categoryValue);
  };

  const totalPrompts = Object.values(templatesByCategory).reduce(
    (sum, templates) => sum + templates.length,
    0
  );

  return (
    <section className="py-12 md:py-16">
      <div className="container">
        <div className="mx-auto max-w-7xl">
          {/* Category Filter */}
          <div className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-muted-foreground text-sm">
                {totalPrompts} prompts available
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedCategory === null ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(null)}
              >
                All Categories
              </Button>
              {categories.map((category) => {
                const count = templatesByCategory[category.value]?.length || 0;
                if (count === 0) return null;

                return (
                  <Button
                    key={category.value}
                    variant={
                      selectedCategory === category.value ? 'default' : 'outline'
                    }
                    size="sm"
                    onClick={() => setSelectedCategory(category.value)}
                  >
                    <span className="mr-1">{category.icon}</span>
                    {category.label}
                    <Badge variant="secondary" className="ml-2">
                      {count}
                    </Badge>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Prompts by Category */}
          {Object.keys(displayTemplates).length === 0 ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="text-center">
                <p className="text-muted-foreground mb-4">
                  No prompts available yet
                </p>
                <Link href="/nano-banana-pro">
                  <Button>Create Your Own</Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              {Object.entries(displayTemplates).map(([categoryValue, templates]) => {
                const categoryInfo = getCategoryInfo(categoryValue);
                if (!categoryInfo || templates.length === 0) return null;

                return (
                  <div key={categoryValue}>
                    {/* Category Header */}
                    <div className="mb-6 flex items-center gap-3">
                      <span className="text-2xl">{categoryInfo.icon}</span>
                      <h2 className="text-2xl font-bold">{categoryInfo.label}</h2>
                      <Badge variant="secondary">{templates.length}</Badge>
                    </div>

                    {/* Prompts Grid */}
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {templates.map((template) => (
                        <Card key={template.id} className="flex flex-col">
                          <CardHeader className="pb-3">
                            <h3 className="font-semibold leading-tight">
                              {template.title}
                            </h3>
                          </CardHeader>
                          <CardContent className="flex-1 pb-3">
                            <p className="text-muted-foreground line-clamp-3 text-sm">
                              {template.prompt}
                            </p>
                          </CardContent>
                          <CardFooter className="flex flex-col gap-3 pt-0">
                            {/* Stats */}
                            <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
                              <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1">
                                  <Sparkles className="h-3 w-3" />
                                  {template.uses || 0} uses
                                </span>
                                <span className="flex items-center gap-1">
                                  <Heart className="h-3 w-3" />
                                  {template.likes || 0}
                                </span>
                              </div>
                              {template.isFeatured && (
                                <Badge variant="default" className="text-xs">
                                  Featured
                                </Badge>
                              )}
                            </div>

                            {/* Actions */}
                            <div className="flex w-full gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1"
                                onClick={() => handleCopyPrompt(template.prompt)}
                              >
                                <Copy className="mr-1 h-3 w-3" />
                                Copy
                              </Button>
                              <Button
                                size="sm"
                                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                                onClick={() => handleUsePrompt(template.prompt)}
                              >
                                <Sparkles className="mr-1 h-3 w-3" />
                                Use
                              </Button>
                            </div>
                          </CardFooter>
                        </Card>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* CTA Section */}
          <div className="mt-16 rounded-lg border border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 p-8 text-center dark:border-purple-800 dark:from-purple-950/50 dark:to-pink-950/50">
            <h3 className="mb-3 text-2xl font-bold">
              Ready to create amazing images?
            </h3>
            <p className="text-muted-foreground mx-auto mb-6 max-w-2xl">
              Use any of these prompts or create your own. Our AI image generator
              powered by Nano Banana Pro delivers stunning results in seconds.
            </p>
            <Link href="/nano-banana-pro">
              <Button
                size="lg"
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Start Creating Now
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
