# 📥 Article Import from URL - Guide

## ✨ What's New

You can now **import articles directly from URLs** without manually copying content!

---

## 🚀 How to Use

### **Step 1: Go to Admin Articles**
```
URL: http://localhost:5173/admin/articles
```

### **Step 2: Click "Import from URL" Button**
You'll see two buttons:
- **Import from URL** (blue) ← Click this
- **New Article** (primary)

### **Step 3: Paste Article Link**
In the modal that appears:
```
Paste your article URL:
https://startupchronicle.in/why-most-startup-pitch-decks-fail-before-investors-reach-slide-five/
```

### **Step 4: Click "Import Article"**
System automatically:
- ✅ Fetches article content
- ✅ Extracts title
- ✅ Extracts author name
- ✅ Extracts featured image
- ✅ Extracts article text
- ✅ Calculates read time

### **Step 5: Review & Edit**
The form auto-fills with:
- **Title** - Article headline
- **Author** - Author name
- **Content** - Article text
- **Featured Image** - Article image
- **Category** - Set to "General" (you can change)

### **Step 6: Make Changes (Optional)**
Edit any field you want:
- Change title
- Edit author
- Add/change images
- Adjust category
- Modify excerpt

### **Step 7: Publish**
```
1. Check "Publish Article" ✓
2. Click "Create Article"
3. Done! Article appears on /media
```

---

## 📋 What Gets Imported

From the article URL, the system extracts:

| What | Where It Comes From |
|------|-------------------|
| **Title** | Open Graph meta tag or first H1 |
| **Author** | Author meta tag or page content |
| **Content** | Main article body HTML |
| **Featured Image** | Open Graph image or first img tag |
| **Excerpt** | Meta description or first paragraph |
| **Read Time** | Auto-calculated from word count |

---

## ✅ Supported Sources

These websites work great:
- ✅ Medium articles
- ✅ Dev.to posts
- ✅ Startup Chronicle (your example)
- ✅ LinkedIn articles
- ✅ WordPress blogs
- ✅ Any website with proper HTML structure

**Note:** Some websites with heavy JavaScript may not work perfectly in that case, manually copy-paste the content.

---

## 🎯 Example: Your Link

### **Article URL:**
```
https://startupchronicle.in/why-most-startup-pitch-decks-fail-before-investors-reach-slide-five/
```

### **What Happens:**

1. **Paste in Import Modal**
   ```
   Input: https://startupchronicle.in/why-most-startup-pitch-decks-fail...
   ```

2. **System Fetches & Analyzes**
   ```
   Extracting: Title, Author, Images, Content...
   ```

3. **Form Auto-Fills**
   ```
   Title: "Why Most Startup Pitch Decks Fail..."
   Author: [Extracted author name]
   Content: [Full article text]
   Image: [Featured image URL]
   ```

4. **You Review**
   ```
   Check everything looks good
   Make any edits you want
   ```

5. **Publish**
   ```
   Click "Publish Article"
   Article appears on /media page
   ```

---

## ⚠️ Troubleshooting

### **"Failed to import article"**
- Check the URL is correct
- Try a simpler article (more structured HTML)
- Manually copy content instead

### **Missing author name**
- Website might not have author info
- You can manually enter it in the form

### **Wrong image extracted**
- Website might have multiple images
- You can change it in the form

### **Content looks messy**
- Some websites have complex HTML
- Clean it up in the form before publishing

---

## 💡 Tips & Best Practices

1. **Review Before Publishing**
   - Always check imported content
   - Fix formatting if needed
   - Add your own images if better

2. **Edit the Excerpt**
   - Generated excerpt might be too long
   - Make it catchy and short (100-150 chars)

3. **Set Correct Category**
   - Default is "General"
   - Change to topic (Fundraising, Startup Tips, etc.)

4. **Add Author Image**
   - Makes article look more professional
   - Paste URL to author's profile photo

5. **Customize Read Time**
   - Auto-calculated, but you can adjust
   - Based on word count

---

## 🔗 Quick Links

- **Import Articles**: `/admin/articles` → Click "Import from URL"
- **View All Articles**: `/media`
- **Your Example Article**: Already ready to import!

---

## 🎊 Benefits

✅ **Saves Time** - No manual typing
✅ **Automatic** - Content fetches automatically
✅ **Review First** - You can edit before publishing
✅ **Flexible** - Works with most websites
✅ **Easy** - Just paste URL and go

---

## 📱 Works On

- ✅ Desktop
- ✅ Tablet
- ✅ Mobile (paste URL is easy)

---

## 🚀 Ready to Try?

1. Go to `/admin/articles`
2. Click "Import from URL"
3. Paste your article link
4. Review and publish!

That's it! 🎉

---

**Feature**: Article Import from URL
**Status**: ✅ Active
**Version**: 1.0.0
