-- Navbar Appearance CMS Settings
CREATE TABLE IF NOT EXISTS public.navbar_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  published_config JSONB NOT NULL,
  draft_config JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT navbar_settings_singleton_id CHECK (id = 'default')
);

ALTER TABLE public.navbar_settings ENABLE ROW LEVEL SECURITY;

INSERT INTO public.navbar_settings (id, published_config, draft_config, updated_at)
VALUES (
  'default',
  '{
    "leftImageUrl": "/images/santa.webp",
    "rightImageUrl": "/images/merry-christmas.webp",
    "showLeftDesktop": true,
    "showLeftMobile": true,
    "showRightDesktop": true,
    "showRightMobile": true,
    "outerBgColor": "#FFFFFF",
    "capsuleBgColor": "#F4C6D7",
    "textColor": "#800020",
    "hoverColor": "#C5A880",
    "activeColor": "#800020"
  }'::jsonb,
  '{
    "leftImageUrl": "/images/santa.webp",
    "rightImageUrl": "/images/merry-christmas.webp",
    "showLeftDesktop": true,
    "showLeftMobile": true,
    "showRightDesktop": true,
    "showRightMobile": true,
    "outerBgColor": "#FFFFFF",
    "capsuleBgColor": "#F4C6D7",
    "textColor": "#800020",
    "hoverColor": "#C5A880",
    "activeColor": "#800020"
  }'::jsonb,
  NOW()
)
ON CONFLICT (id) DO NOTHING;
