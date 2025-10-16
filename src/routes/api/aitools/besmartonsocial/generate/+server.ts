import { json, type RequestHandler } from '@sveltejs/kit';
import { produceSocialMediaContent } from '../helper';
import type { Post } from '../../../../../extension/types';
import type { AiPrompt } from '@prisma/client';

export const POST: RequestHandler = async ({request, locals}) => {
    const { user, aiTool } = locals;
    if (!user) {
        return json({content: "", error: "Unauthorized. Please provide valid authentication."}, {status: 401});
    }
    if (!aiTool) {
        return json({content: "", error: "AI tool not found."}, {status: 404});
    }
    const { posts, location, username, prompts } = await request.json() as { posts: Post[], location: Location, username: string, prompts: AiPrompt[] };;
    let channel = location.hostname === 'www.reddit.com' ? `reddit /r/${location.pathname.split('/')[2]}` : location.hostname;
    const url = location.origin + location.pathname;
    if (channel === 'x.com') channel = 'twitter';
    // For each post, update the content field by removing \n followed by one or more spaces
    posts.forEach((post) => {
        post.content = post.content.replaceAll(/\n\s+/g, '\n').replaceAll(/\n{2,}/g, '\n');
        // Remove to first and last \n
        if (post.content.startsWith('\n')) {
            post.content = post.content.slice(1);
        }
        if (post.content.endsWith('\n')) {
            post.content = post.content.slice(0, -1);
        }
    });
    const lastPostIsUser = posts[posts.length - 2]?.author === username;
    const respondingtouser = lastPostIsUser ? `Your username is '${username}', and this last post is an answer to your previous one.` : '';


    const post = await produceSocialMediaContent({appId: aiTool.id, userId: user.id}, {content:posts, prompts, channel, url, username, respondingtouser});
    if (post.error) {
        return json(post, {status: 422});
    } else {
        return json(post, {status: 200});
    }
};