import { SocialAccount } from "@shared/schema";

export interface PlatformPost {
  id: string;
  content: string;
  mediaUrls?: string[];
  publishedAt: Date;
  metrics?: {
    likes?: number;
    shares?: number;
    comments?: number;
    impressions?: number;
    engagement?: number;
  };
}

export interface PublishOptions {
  content: string;
  mediaUrls?: string[];
  scheduledAt?: Date;
  threadPosts?: string[];
}

export interface PlatformConfig {
  name: string;
  authUrl: string;
  scopes: string[];
  apiVersion?: string;
}

// Platform configurations - Facebook and Instagram only
export const PLATFORM_CONFIGS: Record<string, PlatformConfig> = {
  facebook: {
    name: 'Facebook',
    authUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
    scopes: [
      'pages_manage_posts', 
      'pages_read_engagement', 
      'pages_show_list',
      'business_management',
      'pages_manage_metadata',
      'pages_read_user_content',
      'publish_actions'
    ],
    apiVersion: 'v18.0'
  },
  instagram: {
    name: 'Instagram Business',
    authUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
    scopes: [
      'instagram_basic',
      'instagram_content_publish',
      'pages_show_list',
      'pages_read_engagement',
      'business_management'
    ],
    apiVersion: 'v18.0'
  }
};

export class SocialMediaService {

  // Facebook integration
  async publishToFacebook(account: SocialAccount, options: PublishOptions): Promise<PlatformPost> {
    try {
      const facebookAPI = `https://graph.facebook.com/v18.0/${account.accountId}/feed`;
      
      const postData: any = {
        message: options.content,
        access_token: account.accessToken,
      };

      if (options.mediaUrls?.length) {
        // For single image
        if (options.mediaUrls.length === 1) {
          postData.link = options.mediaUrls[0];
        } else {
          // For multiple images, use batch upload
          const mediaIds = await this.uploadFacebookMedia(account, options.mediaUrls);
          postData.attached_media = mediaIds.map(id => ({ media_fbid: id }));
        }
      }

      const response = await fetch(facebookAPI, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      });

      if (!response.ok) {
        throw new Error(`Facebook API error: ${response.statusText}`);
      }

      const result = await response.json();
      
      return {
        id: result.id,
        content: options.content,
        mediaUrls: options.mediaUrls,
        publishedAt: new Date(),
      };
    } catch (error) {
      console.error('Facebook publish error:', error);
      throw new Error('Failed to publish to Facebook');
    }
  }

  // Instagram integration
  async publishToInstagram(account: SocialAccount, options: PublishOptions): Promise<PlatformPost> {
    try {
      // Instagram requires Facebook Graph API
      const instagramAPI = `https://graph.facebook.com/v18.0/${account.accountId}/media`;
      
      let mediaObject: any = {
        caption: options.content,
        access_token: account.accessToken,
      };

      if (options.mediaUrls?.length) {
        if (options.mediaUrls[0].includes('video')) {
          mediaObject.media_type = 'VIDEO';
          mediaObject.video_url = options.mediaUrls[0];
        } else {
          mediaObject.image_url = options.mediaUrls[0];
        }
      }

      // Create media object
      const mediaResponse = await fetch(instagramAPI, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(mediaObject),
      });

      if (!mediaResponse.ok) {
        throw new Error(`Instagram media creation error: ${mediaResponse.statusText}`);
      }

      const mediaResult = await mediaResponse.json();
      
      // Publish the media
      const publishAPI = `https://graph.facebook.com/v18.0/${account.accountId}/media_publish`;
      const publishResponse = await fetch(publishAPI, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          creation_id: mediaResult.id,
          access_token: account.accessToken,
        }),
      });

      if (!publishResponse.ok) {
        throw new Error(`Instagram publish error: ${publishResponse.statusText}`);
      }

      const publishResult = await publishResponse.json();
      
      return {
        id: publishResult.id,
        content: options.content,
        mediaUrls: options.mediaUrls,
        publishedAt: new Date(),
      };
    } catch (error) {
      console.error('Instagram publish error:', error);
      throw new Error('Failed to publish to Instagram');
    }
  }



  // Generic publish method - Facebook and Instagram only
  async publishPost(account: SocialAccount, options: PublishOptions): Promise<PlatformPost> {
    switch (account.platform) {
      case 'facebook':
        return this.publishToFacebook(account, options);
      case 'instagram':
        return this.publishToInstagram(account, options);
      default:
        throw new Error(`Unsupported platform: ${account.platform}. Only Facebook and Instagram are supported.`);
    }
  }

  // Get OAuth URL for Facebook/Instagram connection
  getOAuthUrl(platform: string, redirectUri: string): string {
    if (platform !== 'facebook' && platform !== 'instagram') {
      throw new Error(`Unsupported platform: ${platform}. Only Facebook and Instagram are supported.`);
    }

    const config = PLATFORM_CONFIGS[platform];
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: process.env.FACEBOOK_APP_ID || '',
      redirect_uri: redirectUri,
      scope: config.scopes.join(','),
      state: platform,
    });

    return `${config.authUrl}?${params.toString()}`;
  }

  // Helper method for Facebook media upload
  private async uploadFacebookMedia(account: SocialAccount, mediaUrls: string[]): Promise<string[]> {
    const mediaIds: string[] = [];
    
    for (const mediaUrl of mediaUrls) {
      try {
        const uploadAPI = `https://graph.facebook.com/v18.0/${account.accountId}/photos`;
        const response = await fetch(uploadAPI, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: mediaUrl,
            published: false,
            access_token: account.accessToken,
          }),
        });

        const result = await response.json();
        if (result.id) {
          mediaIds.push(result.id);
        }
      } catch (error) {
        console.error('Facebook media upload error:', error);
      }
    }

    return mediaIds;
  }

  // Get platform analytics - Facebook and Instagram only
  async getPlatformAnalytics(account: SocialAccount, postId?: string): Promise<any> {
    switch (account.platform) {
      case 'facebook':
        return this.getFacebookAnalytics(account, postId);
      case 'instagram':
        return this.getInstagramAnalytics(account, postId);
      default:
        throw new Error(`Unsupported platform: ${account.platform}. Only Facebook and Instagram are supported.`);
    }
  }

  private async getFacebookAnalytics(account: SocialAccount, postId?: string): Promise<any> {
    try {
      const analyticsAPI = postId 
        ? `https://graph.facebook.com/v18.0/${postId}/insights`
        : `https://graph.facebook.com/v18.0/${account.accountId}/insights`;

      const response = await fetch(`${analyticsAPI}?access_token=${account.accessToken}&metric=post_impressions,post_engagements,post_clicks,post_reactions_like_total`);
      const result = await response.json();
      
      return result.data || {};
    } catch (error) {
      console.error('Facebook analytics error:', error);
      return {};
    }
  }

  private async getInstagramAnalytics(account: SocialAccount, postId?: string): Promise<any> {
    try {
      const analyticsAPI = postId 
        ? `https://graph.facebook.com/v18.0/${postId}/insights`
        : `https://graph.facebook.com/v18.0/${account.accountId}/insights`;

      const response = await fetch(`${analyticsAPI}?access_token=${account.accessToken}&metric=impressions,reach,engagement,saves`);
      const result = await response.json();
      
      return result.data || {};
    } catch (error) {
      console.error('Instagram analytics error:', error);
      return {};
    }
  }
}

export const socialMediaService = new SocialMediaService();
