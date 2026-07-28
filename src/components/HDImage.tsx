"use client"

import * as React from "react"
import Image, { ImageProps } from "next/image"

interface HDImageProps extends Omit<ImageProps, "src"> {
  originalSrc: string
  title: string
}

const CACHE_PREFIX = "wibu_anilist_";

export function HDImage({ originalSrc, title, alt, ...props }: HDImageProps) {
  const [src, setSrc] = React.useState<string>(originalSrc)
  
  React.useEffect(() => {
    if (!title) return;
    
    // Always reset to original src when props change to prevent stale images
    // from previous renders when React reuses DOM nodes
    setSrc(originalSrc);

    const cacheKey = CACHE_PREFIX + title;
    const cached = localStorage.getItem(cacheKey);
    if (cached && cached !== "not_found") {
      setSrc(cached);
      return;
    }
    if (cached === "not_found") {
      return;
    }

    const query = `
      query ($search: String) {
        Media (search: $search, type: ANIME, sort: SEARCH_MATCH) {
          coverImage {
            extraLarge
          }
        }
      }
    `;

    // Clean title for better search results
    const cleanTitle = title
      .replace(/Sub Indo/gi, "")
      .replace(/Season \d+/gi, "")
      .replace(/S\d+/gi, "")
      .replace(/\(TV\)/gi, "")
      .replace(/Part \d+/gi, "")
      .trim();

    // Stagger requests to avoid 429 Too Many Requests
    const delay = Math.random() * 2000;
    
    const timeoutId = setTimeout(() => {
      fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          query,
          variables: { search: cleanTitle }
        })
      })
      .then(res => res.json())
      .then(data => {
        const cover = data?.data?.Media?.coverImage?.extraLarge;
        if (cover) {
          setSrc(cover);
          localStorage.setItem(cacheKey, cover);
        } else {
          localStorage.setItem(cacheKey, "not_found");
        }
      })
      .catch(err => {
        console.error("Failed to fetch HD cover for", cleanTitle, err);
      });
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [title, originalSrc]);

  return <Image src={src} alt={alt || title} unoptimized {...props} />
}
