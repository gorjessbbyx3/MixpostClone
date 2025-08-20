import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Link as LinkIcon, 
  ExternalLink, 
  CheckCircle, 
  AlertCircle,
  Trash2,
  Settings,
  Zap,
  Shield
} from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function PlatformConnector() {
  const [connectingPlatform, setConnectingPlatform] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: socialAccounts, isLoading } = useQuery({
    queryKey: ['/api/social-accounts'],
  });

  const deleteAccountMutation = useMutation({
    mutationFn: (accountId: number) => api.delete(`/api/social-accounts/${accountId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/social-accounts'] });
      toast({
        title: "Account disconnected",
        description: "Social media account has been disconnected successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to disconnect account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const connectedAccounts = socialAccounts?.accounts || [];

  // Focused on Facebook and Instagram only
  const platforms = [
    {
      id: 'facebook',
      name: 'Facebook',
      description: 'Manage your Facebook pages and business accounts with comprehensive tools',
      color: 'bg-blue-800',
      textColor: 'text-blue-800',
      bgColor: 'bg-blue-50 dark:bg-blue-950',
      borderColor: 'border-blue-200 dark:border-blue-800',
      icon: '📘',
      features: ['Business Pages', 'Timeline Posts', 'Stories', 'Facebook Reels', 'Advanced Analytics', 'Audience Insights'],
    },
    {
      id: 'instagram',
      name: 'Instagram Business',
      description: 'Post photos, videos, and stories to Instagram with business insights',
      color: 'bg-pink-500',
      textColor: 'text-pink-600',
      bgColor: 'bg-pink-50 dark:bg-pink-950',
      borderColor: 'border-pink-200 dark:border-pink-800',
      icon: '📷',
      features: ['Photos & Videos', 'Stories', 'Instagram Reels', 'IGTV', 'Shopping Tags', 'Creator Tools'],
    },
  ];

  const handleConnect = async (platform: string) => {
    try {
      setConnectingPlatform(platform);
      
      const response = await api.get(`/api/oauth/${platform}`);
      const data = await response.json();
      
      if (data.authUrl) {
        // Open OAuth popup
        const popup = window.open(
          data.authUrl,
          'oauth',
          'width=600,height=600,scrollbars=yes,resizable=yes'
        );

        // Listen for OAuth completion
        const checkClosed = setInterval(() => {
          if (popup?.closed) {
            clearInterval(checkClosed);
            setConnectingPlatform(null);
            // Refresh accounts after potential connection
            queryClient.invalidateQueries({ queryKey: ['/api/social-accounts'] });
          }
        }, 1000);
      }
    } catch (error) {
      toast({
        title: "Connection failed",
        description: `Failed to connect to ${platform}. Please try again.`,
        variant: "destructive",
      });
      setConnectingPlatform(null);
    }
  };

  const handleDisconnect = (accountId: number) => {
    if (window.confirm('Are you sure you want to disconnect this account?')) {
      deleteAccountMutation.mutate(accountId);
    }
  };

  const getConnectedAccount = (platformId: string) => {
    return connectedAccounts.find(account => account.platform === platformId);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-24"></div>
                  <div className="h-3 bg-muted rounded w-48"></div>
                </div>
                <div className="h-9 bg-muted rounded w-20"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* OAuth Integration Notice */}
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          <div className="flex items-center justify-between">
            <span>All platform connections use official OAuth flows for maximum security.</span>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <CheckCircle className="h-3 w-3 mr-1" />
              Secure
            </Badge>
          </div>
        </AlertDescription>
      </Alert>

      {/* Connected Accounts Summary */}
      {connectedAccounts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span>Connected Accounts ({connectedAccounts.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {connectedAccounts.map((account) => (
                <Badge
                  key={account.id}
                  variant="outline"
                  className="capitalize bg-green-50 text-green-700 border-green-200"
                >
                  {account.platform} • {account.displayName || account.username}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Platforms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {platforms.map((platform) => {
          const connectedAccount = getConnectedAccount(platform.id);
          const isConnected = !!connectedAccount;
          const isConnecting = connectingPlatform === platform.id;

          return (
            <Card
              key={platform.id}
              className={`transition-all hover:shadow-lg ${
                isConnected 
                  ? `${platform.bgColor} ${platform.borderColor}` 
                  : 'hover:border-primary/50'
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${platform.color}`}>
                      <span className="text-white text-lg">{platform.icon}</span>
                    </div>
                    <div>
                      <CardTitle className="text-lg">{platform.name}</CardTitle>
                      {isConnected && (
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge
                            variant="outline"
                            className="bg-green-100 text-green-700 border-green-200"
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Connected
                          </Badge>
                          {connectedAccount?.isActive && (
                            <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">
                              Active
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {isConnected ? (
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDisconnect(connectedAccount.id)}
                        disabled={deleteAccountMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      onClick={() => handleConnect(platform.id)}
                      disabled={isConnecting}
                      className="flex items-center space-x-2"
                    >
                      {isConnecting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Connecting...</span>
                        </>
                      ) : (
                        <>
                          <LinkIcon className="h-4 w-4" />
                          <span>Connect</span>
                          <ExternalLink className="h-3 w-3" />
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </CardHeader>

              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {platform.description}
                </p>

                {isConnected && connectedAccount && (
                  <div className="space-y-3 mb-4">
                    <div className="p-3 bg-background rounded-lg border">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-foreground">
                            {connectedAccount.displayName || connectedAccount.username}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            @{connectedAccount.username}
                          </p>
                        </div>
                        {connectedAccount.avatar && (
                          <div className="w-10 h-10 bg-muted rounded-full"></div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-foreground">Features:</h4>
                  <div className="flex flex-wrap gap-1">
                    {platform.features.map((feature, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* AI Enhancement Notice */}
                <div className="mt-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 rounded-lg border border-purple-200 dark:border-purple-800">
                  <div className="flex items-center space-x-2">
                    <Zap className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
                      AI-Enhanced Integration
                    </span>
                  </div>
                  <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                    Unlimited content optimization and analytics for this platform
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Integration Help */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5" />
            <span>Need Help?</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Having trouble connecting your accounts? Here are some common solutions:
          </p>
          <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
            <li>Make sure you're logged into the platform in another tab</li>
            <li>Check that pop-ups are enabled for this site</li>
            <li>Ensure you have the necessary permissions on the account</li>
            <li>Try refreshing the page and attempting the connection again</li>
          </ul>
          <div className="flex space-x-2 mt-4">
            <Button variant="outline" size="sm">
              View Documentation
            </Button>
            <Button variant="outline" size="sm">
              Contact Support
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
