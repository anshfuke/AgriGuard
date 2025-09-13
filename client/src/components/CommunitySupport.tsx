import { useState } from 'react';
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, MessageCircle, Heart, Plus, User, Shield, Phone, RefreshCw } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface CommunityPost {
  id: string;
  userId: string;
  content: string;
  isAnonymous: boolean;
  category: "general" | "mental-health" | "farming-tips" | "climate-concern";
  isUrgent: boolean;
  tags?: string[];
  likes: number;
  replies: number;
  createdAt: string;
  updatedAt: string;
  // Additional fields for display
  authorName?: string;
}

interface CommunityReply {
  id: string;
  postId: string;
  userId: string;
  content: string;
  isAnonymous: boolean;
  isCounselorResponse: boolean;
  createdAt: string;
  authorName?: string;
}

interface CommunitySupportProps {
  onCallCounselor?: () => void;
}

export default function CommunitySupport({ onCallCounselor }: CommunitySupportProps) {
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('general');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  
  const { toast } = useToast();
  const { user } = useAuth();

  // Fetch community posts
  const { 
    data: posts = [], 
    isLoading: postsLoading, 
    refetch: refetchPosts 
  } = useQuery({
    queryKey: ["/api/community/posts", categoryFilter === 'all' ? '' : categoryFilter],
    select: (data: CommunityPost[]) => data || [],
  });

  // Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ["/api/community/categories"],
    select: (data: string[]) => data || [],
  });

  // Create new post mutation
  const createPostMutation = useMutation({
    mutationFn: async (postData: {
      content: string;
      category: string;
      isAnonymous: boolean;
      isUrgent: boolean;
    }) => {
      const response = await apiRequest('POST', '/api/community/posts', postData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      setNewPostContent('');
      setShowNewPost(false);
      toast({
        title: "Post Created",
        description: "Your post has been shared with the community.",
      });
    },
    onError: (error) => {
      console.error("Error creating post:", error);
      toast({
        title: "Error",
        description: "Failed to create post. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Like post mutation
  const likePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await apiRequest('POST', `/api/community/posts/${postId}/like`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
    },
    onError: (error) => {
      console.error("Error liking post:", error);
      toast({
        title: "Error",
        description: "Failed to like post.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitPost = () => {
    if (!newPostContent.trim()) {
      toast({
        title: "Error",
        description: "Please enter some content for your post.",
        variant: "destructive",
      });
      return;
    }

    createPostMutation.mutate({
      content: newPostContent,
      category: selectedCategory,
      isAnonymous,
      isUrgent: selectedCategory === 'mental-health'
    });
  };

  const handleLikePost = (postId: string) => {
    likePostMutation.mutate(postId);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'mental-health': return 'bg-red-100 text-red-800';
      case 'farming-tips': return 'bg-green-100 text-green-800';
      case 'climate-concern': return 'bg-orange-100 text-orange-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'mental-health': return 'Mental Health';
      case 'farming-tips': return 'Farming Tips';
      case 'climate-concern': return 'Climate Concern';
      default: return 'General';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const getAuthorDisplay = (post: CommunityPost) => {
    if (post.isAnonymous) return 'Anonymous';
    return post.authorName || 'Community Member';
  };

  const getAuthorInitials = (post: CommunityPost) => {
    if (post.isAnonymous) return 'A';
    const name = post.authorName || 'CM';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (postsLoading) {
    return (
      <div className="space-y-6" data-testid="community-support">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48 mt-2" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="community-support">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            Community Support
          </h2>
          <p className="text-muted-foreground">Connect with fellow farmers and counselors</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={onCallCounselor}
            data-testid="button-call-counselor"
          >
            <Phone className="w-4 h-4 mr-2" />
            Call Counselor
          </Button>
          <Button
            onClick={() => setShowNewPost(!showNewPost)}
            data-testid="button-new-post"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Post
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchPosts()}
            data-testid="button-refresh-posts"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2">
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48" data-testid="select-category-filter">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {getCategoryLabel(category)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* New Post Form */}
      {showNewPost && (
        <Card data-testid="card-new-post">
          <CardHeader>
            <CardTitle>Share with Community</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Share your thoughts, concerns, or farming tips..."
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              className="min-h-24"
              data-testid="textarea-post-content"
            />
            
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    data-testid="checkbox-anonymous"
                  />
                  <Shield className="w-4 h-4" />
                  Post anonymously
                </label>
              </div>
              
              <div className="flex gap-2 ml-auto">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-40" data-testid="select-post-category">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="mental-health">Mental Health</SelectItem>
                    <SelectItem value="farming-tips">Farming Tips</SelectItem>
                    <SelectItem value="climate-concern">Climate Concern</SelectItem>
                  </SelectContent>
                </Select>
                
                <Button
                  variant="outline"
                  onClick={() => setShowNewPost(false)}
                  data-testid="button-cancel-post"
                >
                  Cancel
                </Button>
                
                <Button
                  onClick={handleSubmitPost}
                  disabled={createPostMutation.isPending}
                  data-testid="button-submit-post"
                >
                  {createPostMutation.isPending ? 'Posting...' : 'Post'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Posts List */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No posts yet</h3>
              <p className="text-muted-foreground mb-4">
                Be the first to share something with the community!
              </p>
              <Button onClick={() => setShowNewPost(true)}>
                Create First Post
              </Button>
            </CardContent>
          </Card>
        ) : (
          posts.map((post) => (
            <Card 
              key={post.id} 
              className={`hover-elevate ${post.isUrgent ? 'border-red-200 bg-red-50/50' : ''}`}
              data-testid={`card-post-${post.id}`}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className={post.isAnonymous ? 'bg-gray-200' : 'bg-primary/10'}>
                      {getAuthorInitials(post)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm">{getAuthorDisplay(post)}</span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">{formatTimeAgo(post.createdAt)}</span>
                      <Badge variant="outline" className={getCategoryColor(post.category)}>
                        {getCategoryLabel(post.category)}
                      </Badge>
                      {post.isUrgent && (
                        <Badge variant="outline" className="bg-red-100 text-red-800">
                          Urgent
                        </Badge>
                      )}
                    </div>
                    
                    <p className="text-sm leading-relaxed">{post.content}</p>
                    
                    <div className="flex items-center gap-4 pt-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLikePost(post.id)}
                        disabled={likePostMutation.isPending}
                        data-testid={`button-like-${post.id}`}
                      >
                        <Heart className="w-4 h-4 mr-1" />
                        {post.likes}
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        data-testid={`button-reply-${post.id}`}
                      >
                        <MessageCircle className="w-4 h-4 mr-1" />
                        {post.replies}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}