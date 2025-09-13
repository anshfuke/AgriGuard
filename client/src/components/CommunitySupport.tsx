import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Users, MessageCircle, Heart, Plus, User, Shield, Phone } from "lucide-react";

interface CommunityPost {
  id: string;
  author: string;
  isAnonymous: boolean;
  content: string;
  timestamp: Date;
  category: "general" | "mental-health" | "farming-tips" | "climate-concern";
  likes: number;
  replies: number;
  isUrgent?: boolean;
}

interface CommunitySupportProps {
  onCallCounselor?: () => void;
}

export default function CommunitySupport({ onCallCounselor }: CommunitySupportProps) {
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('general');
  const [isAnonymous, setIsAnonymous] = useState(true);

  // TODO: Remove mock data - replace with real community posts
  const mockPosts: CommunityPost[] = [
    {
      id: '1',
      author: 'Ramesh K.',
      isAnonymous: false,
      content: 'The drought this year has been especially challenging. I\'ve found that mulching has helped retain soil moisture. Anyone else trying this technique?',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      category: 'farming-tips',
      likes: 12,
      replies: 5
    },
    {
      id: '2',
      author: 'Anonymous',
      isAnonymous: true,
      content: 'Been feeling really anxious about the upcoming monsoon predictions. The uncertainty is affecting my sleep and appetite. Has anyone dealt with similar climate anxiety?',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      category: 'mental-health',
      likes: 8,
      replies: 15,
      isUrgent: true
    },
    {
      id: '3',
      author: 'Priya S.',
      isAnonymous: false,
      content: 'Sharing my experience with drought-resistant millet varieties. They\'ve given me 40% better yield compared to traditional crops this season. Happy to share seeds!',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      category: 'farming-tips',
      likes: 25,
      replies: 8
    }
  ];

  const [posts, setPosts] = useState<CommunityPost[]>(mockPosts);

  const handleSubmitPost = () => {
    if (!newPostContent.trim()) return;

    const newPost: CommunityPost = {
      id: Date.now().toString(),
      author: isAnonymous ? 'Anonymous' : 'Current User',
      isAnonymous,
      content: newPostContent,
      timestamp: new Date(),
      category: selectedCategory as any,
      likes: 0,
      replies: 0,
      isUrgent: selectedCategory === 'mental-health'
    };

    setPosts([newPost, ...posts]);
    setNewPostContent('');
    setShowNewPost(false);
  };

  const handleLikePost = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId ? { ...post, likes: post.likes + 1 } : post
    ));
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
        </div>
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
                <Button
                  variant="outline"
                  onClick={() => setShowNewPost(false)}
                  data-testid="button-cancel-post"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitPost}
                  disabled={!newPostContent.trim()}
                  data-testid="button-submit-post"
                >
                  Post
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Posts Feed */}
      <div className="space-y-4">
        {posts.map((post) => (
          <Card key={post.id} className={`hover-elevate ${post.isUrgent ? 'border-red-200 bg-red-50' : ''}`} 
                data-testid={`card-post-${post.id}`}>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Avatar className="w-10 h-10">
                  {post.isAnonymous ? (
                    <AvatarFallback>
                      <Shield className="w-5 h-5" />
                    </AvatarFallback>
                  ) : (
                    <AvatarFallback>
                      <User className="w-5 h-5" />
                    </AvatarFallback>
                  )}
                </Avatar>
                
                <div className="flex-1 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-medium" data-testid={`text-author-${post.id}`}>
                        {post.author}
                      </span>
                      <Badge variant="outline" className={getCategoryColor(post.category)}>
                        {getCategoryLabel(post.category)}
                      </Badge>
                      {post.isUrgent && (
                        <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">
                          Needs Support
                        </Badge>
                      )}
                    </div>
                    <span className="text-sm text-muted-foreground" data-testid={`text-time-${post.id}`}>
                      {post.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  
                  <p className="text-sm leading-relaxed" data-testid={`text-content-${post.id}`}>
                    {post.content}
                  </p>
                  
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLikePost(post.id)}
                      className="text-muted-foreground hover:text-red-500"
                      data-testid={`button-like-${post.id}`}
                    >
                      <Heart className="w-4 h-4 mr-1" />
                      {post.likes}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground"
                      data-testid={`button-reply-${post.id}`}
                    >
                      <MessageCircle className="w-4 h-4 mr-1" />
                      {post.replies} replies
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}