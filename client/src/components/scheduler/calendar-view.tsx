import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  Eye,
  Edit,
  Trash2
} from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths } from "date-fns";

interface Post {
  id: number;
  title?: string;
  content: string;
  platforms: string[];
  scheduledAt: string;
  status: string;
  mediaUrls?: string[];
}

interface CalendarViewProps {
  posts: Post[];
}

export default function CalendarView({ posts }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get posts for the current month
  const monthPosts = useMemo(() => {
    return posts.filter(post => {
      if (!post.scheduledAt) return false;
      const postDate = new Date(post.scheduledAt);
      return isSameMonth(postDate, currentDate);
    });
  }, [posts, currentDate]);

  // Get posts for a specific date
  const getPostsForDate = (date: Date) => {
    return monthPosts.filter(post => {
      const postDate = new Date(post.scheduledAt);
      return isSameDay(postDate, date);
    });
  };

  // Get posts for selected date
  const selectedDatePosts = selectedDate ? getPostsForDate(selectedDate) : [];

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1));
    setSelectedDate(null);
    setSelectedPost(null);
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setSelectedPost(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-500';
      case 'scheduled':
        return 'bg-blue-500';
      case 'draft':
        return 'bg-gray-500';
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-400';
    }
  };

  const getPlatformColor = (platform: string) => {
    const colors = {
      twitter: 'bg-blue-400',
      linkedin: 'bg-blue-600',
      facebook: 'bg-blue-800',
      instagram: 'bg-pink-500',
      discord: 'bg-indigo-600',
      bluesky: 'bg-sky-500',
    };
    return colors[platform as keyof typeof colors] || 'bg-gray-500';
  };

  const getDayPostCount = (date: Date) => {
    return getPostsForDate(date).length;
  };

  const isToday = (date: Date) => {
    return isSameDay(date, new Date());
  };

  const isSelected = (date: Date) => {
    return selectedDate && isSameDay(date, selectedDate);
  };

  // Calculate week layout
  const weeks = [];
  const startDate = new Date(monthStart);
  startDate.setDate(startDate.getDate() - startDate.getDay()); // Start from Sunday

  for (let week = 0; week < 6; week++) {
    const days = [];
    for (let day = 0; day < 7; day++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + (week * 7) + day);
      days.push(date);
    }
    weeks.push(days);
    
    // Stop if we've covered the entire month
    if (days[days.length - 1] > monthEnd) break;
  }

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Content Calendar</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateMonth('prev')}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h2 className="text-lg font-semibold min-w-[140px] text-center">
                {format(currentDate, 'MMMM yyyy')}
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateMonth('next')}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-4">
              {/* Calendar Grid */}
              <div className="space-y-2">
                {/* Week Day Headers */}
                <div className="grid grid-cols-7 gap-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Days */}
                {weeks.map((week, weekIndex) => (
                  <div key={weekIndex} className="grid grid-cols-7 gap-2">
                    {week.map((date, dayIndex) => {
                      const postsCount = getDayPostCount(date);
                      const dayPosts = getPostsForDate(date);
                      const isCurrentMonth = isSameMonth(date, currentDate);
                      
                      return (
                        <div
                          key={dayIndex}
                          className={`relative min-h-[80px] p-2 border rounded-lg cursor-pointer transition-colors ${
                            isCurrentMonth 
                              ? 'hover:bg-muted/50' 
                              : 'opacity-50'
                          } ${
                            isSelected(date) 
                              ? 'border-primary bg-primary/5' 
                              : 'border-border'
                          } ${
                            isToday(date) 
                              ? 'bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800' 
                              : ''
                          }`}
                          onClick={() => handleDateClick(date)}
                        >
                          {/* Date Number */}
                          <div className={`text-sm font-medium ${
                            isToday(date) 
                              ? 'text-blue-600 dark:text-blue-400' 
                              : isCurrentMonth 
                                ? 'text-foreground' 
                                : 'text-muted-foreground'
                          }`}>
                            {format(date, 'd')}
                          </div>

                          {/* Posts Indicators */}
                          {postsCount > 0 && (
                            <div className="space-y-1 mt-1">
                              {dayPosts.slice(0, 2).map((post, index) => (
                                <div
                                  key={index}
                                  className={`h-1.5 rounded-full ${getStatusColor(post.status)}`}
                                  title={`${post.status}: ${post.content.substring(0, 50)}...`}
                                />
                              ))}
                              {postsCount > 2 && (
                                <div className="text-xs text-muted-foreground text-center">
                                  +{postsCount - 2} more
                                </div>
                              )}
                            </div>
                          )}

                          {/* Post Count Badge */}
                          {postsCount > 0 && (
                            <Badge 
                              variant="secondary" 
                              className="absolute top-1 right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                            >
                              {postsCount}
                            </Badge>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Selected Date Details */}
        <div className="space-y-4">
          {selectedDate ? (
            <>
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {format(selectedDate, 'EEEE, MMMM d')}
                    </CardTitle>
                    <Button size="sm" className="flex items-center space-x-1">
                      <Plus className="h-4 w-4" />
                      <span>Add Post</span>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {selectedDatePosts.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No posts scheduled for this date</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedDatePosts.map((post) => (
                        <div
                          key={post.id}
                          className={`p-3 border rounded-lg cursor-pointer transition-colors hover:bg-muted/50 ${
                            selectedPost?.id === post.id ? 'border-primary bg-primary/5' : ''
                          }`}
                          onClick={() => setSelectedPost(post)}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <div className={`w-2 h-2 rounded-full ${getStatusColor(post.status)}`}></div>
                                <span className="text-sm font-medium capitalize">{post.status}</span>
                              </div>
                              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                <span>{format(new Date(post.scheduledAt), 'HH:mm')}</span>
                              </div>
                            </div>

                            <p className="text-sm text-foreground line-clamp-2">
                              {post.content}
                            </p>

                            <div className="flex items-center justify-between">
                              <div className="flex space-x-1">
                                {post.platforms.map((platform, index) => (
                                  <div
                                    key={index}
                                    className={`w-3 h-3 rounded ${getPlatformColor(platform)}`}
                                    title={platform}
                                  />
                                ))}
                              </div>
                              {post.mediaUrls && post.mediaUrls.length > 0 && (
                                <Badge variant="outline" className="text-xs">
                                  {post.mediaUrls.length} media
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Selected Post Details */}
              {selectedPost && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">Post Details</CardTitle>
                      <div className="flex space-x-1">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Status:</span>
                        <Badge className={getStatusColor(selectedPost.status)} variant="outline">
                          {selectedPost.status}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Scheduled:</span>
                        <span className="text-sm font-medium">
                          {format(new Date(selectedPost.scheduledAt), 'MMM d, HH:mm')}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-sm text-muted-foreground">Platforms:</span>
                      <div className="flex flex-wrap gap-2">
                        {selectedPost.platforms.map((platform, index) => (
                          <Badge key={index} variant="outline" className="text-xs capitalize">
                            {platform}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-sm text-muted-foreground">Content:</span>
                      <p className="text-sm text-foreground p-3 bg-muted rounded-lg">
                        {selectedPost.content}
                      </p>
                    </div>

                    {selectedPost.mediaUrls && selectedPost.mediaUrls.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-sm text-muted-foreground">Media:</span>
                        <div className="grid grid-cols-2 gap-2">
                          {selectedPost.mediaUrls.slice(0, 4).map((url, index) => (
                            <div key={index} className="w-full h-16 bg-muted rounded border">
                              {/* Media preview would go here */}
                            </div>
                          ))}
                        </div>
                        {selectedPost.mediaUrls.length > 4 && (
                          <p className="text-xs text-muted-foreground">
                            +{selectedPost.mediaUrls.length - 4} more files
                          </p>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Select a date to view scheduled posts</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Calendar Legend */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-foreground">Legend</h4>
            <div className="flex items-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-muted-foreground">Scheduled</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-muted-foreground">Published</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-gray-500"></div>
                <span className="text-muted-foreground">Draft</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-muted-foreground">Failed</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
