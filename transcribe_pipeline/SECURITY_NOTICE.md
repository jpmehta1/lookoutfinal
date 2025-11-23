# 🔒 SECURITY NOTICE - IMMEDIATE ACTION REQUIRED

## ⚠️ YOUR API KEY WAS EXPOSED

Your Gemini API key was hardcoded in the repository. You need to take immediate action:

---

## 🚨 STEP 1: REVOKE THE EXPOSED KEY (DO THIS NOW!)

1. Go to: https://makersuite.google.com/app/apikey
2. Find your exposed API key: `AIzaSyD5uLyJo-7vbkMwzVPjPoicbLFzzpuaqcg`
3. **DELETE IT** immediately
4. Create a **NEW** API key

---

## 🔐 STEP 2: SECURE YOUR NEW KEY

### Create `.env` file:

```bash
cd transcribe_pipeline
cp .env.example .env
```

### Edit `.env` and add your NEW key:

```bash
# Open with your text editor
nano .env
# or
vim .env
# or
code .env
```

Add your NEW key:
```
GEMINI_API_KEY=your-new-api-key-here
```

---

## ✅ STEP 3: VERIFY SECURITY

The code has been updated to:
- ✅ Remove hardcoded API key
- ✅ Use environment variables only
- ✅ Add `.gitignore` to prevent committing `.env`
- ✅ Fail if API key is not configured

---

## 🚀 STEP 4: START SERVER WITH NEW KEY

```bash
cd transcribe_pipeline
./start_server.sh
```

The script will:
1. Check for `.env` file
2. Verify API key is set
3. Start server only if everything is secure

---

## 📋 SECURITY CHECKLIST

- [ ] Revoked the exposed API key on Google AI Studio
- [ ] Created new API key
- [ ] Added new key to `.env` file
- [ ] Verified `.env` is in `.gitignore`
- [ ] **NEVER** commit `.env` to git
- [ ] Server starts successfully with new key

---

## ⚡ Quick Commands

### Delete exposed key and create new one:
```bash
# 1. Visit: https://makersuite.google.com/app/apikey
# 2. Delete old key
# 3. Create new key
# 4. Copy the new key
```

### Set up new key:
```bash
cd transcribe_pipeline
echo "GEMINI_API_KEY=your-new-key-here" > .env
./start_server.sh
```

---

## 🔒 BEST PRACTICES GOING FORWARD

### ✅ DO:
- Store API keys in `.env` files
- Add `.env` to `.gitignore`
- Use environment variables
- Rotate keys regularly
- Use different keys for dev/prod

### ❌ DON'T:
- Hardcode API keys in source code
- Commit `.env` files to git
- Share keys in chat/email
- Use production keys in development
- Leave keys in public repositories

---

## 🆘 IF YOU'VE ALREADY COMMITTED THE KEY TO GIT

If the exposed key was committed to git history:

### Option 1: Remove from Git History (Recommended)
```bash
# This rewrites git history - be careful!
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch transcribe_pipeline/emergency_transcribe.py" \
  --prune-empty --tag-name-filter cat -- --all

# Force push (if already pushed to remote)
git push origin --force --all
```

### Option 2: If Shared Publicly
1. **IMMEDIATELY** revoke the key
2. Create new key
3. Consider the repository compromised
4. May need to create a new repository

---

## 📞 SUPPORT

- Gemini API Keys: https://makersuite.google.com/app/apikey
- Google AI Studio: https://makersuite.google.com/

---

## ✅ VERIFICATION

After following these steps, your setup is secure when:

1. ✅ Old key is deleted from Google AI Studio
2. ✅ New key is stored in `.env` file only
3. ✅ `.env` is listed in `.gitignore`
4. ✅ No hardcoded keys in any source files
5. ✅ Server starts successfully
6. ✅ Git history is cleaned (if applicable)

**Your API key is now secure! 🎉**
