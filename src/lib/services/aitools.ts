import { homepage_aitool_autograder_title, homepage_aitool_autograder_description, homepage_aitool_quizcreator_title, homepage_aitool_quizcreator_description, homepage_aitool_chatbot_title, homepage_aitool_chatbot_description, homepage_aitool_lesson_title, homepage_aitool_lesson_description, homepage_aitool_presentation_title, homepage_aitool_presentation_description, homepage_aitool_email_title, homepage_aitool_email_description, homepage_aitool_image_title, homepage_aitool_image_description, homepage_aitool_reportcard_title, homepage_aitool_reportcard_description, homepage_aitool_textsummarizer_title, homepage_aitool_textsummarizer_description, homepage_aitool_youtubesummarizer_title, homepage_aitool_youtubesummarizer_description, homepage_aitool_quoteoftheday_title, homepage_aitool_quoteoftheday_description, homepage_aitool_socialmediapost_title, homepage_aitool_socialmediapost_description } from "$lib/paraglide/messages";

// Add the interface for the AI tools
export interface AiTool {
  href: string;
  active: boolean;
  favorite: string;
  icon: string;
  titleFn: () => string;
  title: string;
  descriptionFn: () => string;
  description: string;
};

export const aiTools: AiTool[] = [
  {href: '/app/tools/grader', active: false, favorite: "favorite-selected", icon: '/icons/aitools/grade.svg', titleFn: homepage_aitool_autograder_title, title: homepage_aitool_autograder_title(), descriptionFn: homepage_aitool_autograder_description, description: homepage_aitool_autograder_description()},
  {href: '/app/tools/quiz', active: false, favorite: "favorite-selected", icon: '/icons/aitools/quiz.svg', titleFn: homepage_aitool_quizcreator_title, title: homepage_aitool_quizcreator_title(), descriptionFn: homepage_aitool_quizcreator_description, description: homepage_aitool_quizcreator_description()},
  {href: '/app/tools/chatbot', active: false, favorite: "favorite-selected", icon: '/icons/aitools/chatbot.svg', titleFn: homepage_aitool_chatbot_title, title: homepage_aitool_chatbot_title(), descriptionFn: homepage_aitool_chatbot_description, description: homepage_aitool_chatbot_description()},
  {href: '/app/tools/lesson', active: false, favorite: "favorite-selected", icon: '/icons/aitools/lesson.svg', titleFn: homepage_aitool_lesson_title, title: homepage_aitool_lesson_title(), descriptionFn: homepage_aitool_lesson_description, description: homepage_aitool_lesson_description()},
  {href: '/app/tools/presentation', active: false, favorite: "favorite", icon: '/icons/aitools/presentation.svg', titleFn: homepage_aitool_presentation_title, title: homepage_aitool_presentation_title(), descriptionFn: homepage_aitool_presentation_description, description: homepage_aitool_presentation_description()},
  {href: '/app/tools/email', active: false, favorite: "favorite", icon: '/icons/aitools/email-reply.svg', titleFn: homepage_aitool_email_title, title: homepage_aitool_email_title(), descriptionFn: homepage_aitool_email_description, description: homepage_aitool_email_description()},
  {href: '/app/tools/image', active: false, favorite: "favorite", icon: '/icons/aitools/image.svg', titleFn: homepage_aitool_image_title, title: homepage_aitool_image_title(), descriptionFn: homepage_aitool_image_description, description: homepage_aitool_image_description()},
  {href: '/app/tools/reportcard', active: false, favorite: "favorite", icon: '/icons/aitools/reportcard.svg', titleFn: homepage_aitool_reportcard_title, title: homepage_aitool_reportcard_title(), descriptionFn: homepage_aitool_reportcard_description, description: homepage_aitool_reportcard_description()},
  {href: '/app/tools/textsummarizer', active: false, favorite: "favorite", icon: '/icons/aitools/textsummarizer.svg', titleFn: homepage_aitool_textsummarizer_title, title: homepage_aitool_textsummarizer_title(), descriptionFn: homepage_aitool_textsummarizer_description, description: homepage_aitool_textsummarizer_description()},
  {href: '/app/tools/youtubesummarizer', active: false, favorite: "favorite", icon: '/icons/aitools/youtubesummarizer.svg', titleFn: homepage_aitool_youtubesummarizer_title, title: homepage_aitool_youtubesummarizer_title(), descriptionFn: homepage_aitool_youtubesummarizer_description, description: homepage_aitool_youtubesummarizer_description()},
  {href: '/app/tools/quoteoftheday', active: false, favorite: "favorite", icon: '/icons/aitools/quoteoftheday.svg', titleFn: homepage_aitool_quoteoftheday_title, title: homepage_aitool_quoteoftheday_title(), descriptionFn: homepage_aitool_quoteoftheday_description, description: homepage_aitool_quoteoftheday_description()},
  {href: '/app/tools/socialmediapost', active: false, favorite: "favorite", icon: '/icons/aitools/socialmediapost.svg', titleFn: homepage_aitool_socialmediapost_title, title: homepage_aitool_socialmediapost_title(), descriptionFn: homepage_aitool_socialmediapost_description, description: homepage_aitool_socialmediapost_description()},
];
