import { Octokit } from '@octokit/rest'

async function getAccessToken() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found');
  }

  const response = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=github',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  );
  const data = await response.json();
  const connectionSettings = data.items?.[0];
  const accessToken = connectionSettings?.settings?.access_token || connectionSettings?.settings?.oauth?.credentials?.access_token;
  
  if (!accessToken) {
    throw new Error('GitHub not connected or no access token found');
  }
  return accessToken;
}

async function createRepoAndPush() {
  try {
    const accessToken = await getAccessToken();
    const octokit = new Octokit({ auth: accessToken });
    
    const { data: user } = await octokit.rest.users.getAuthenticated();
    console.log(`✓ Authenticated as: ${user.login}`);
    
    const repoName = 'in-the-pocket';
    
    try {
      const { data: existingRepo } = await octokit.rest.repos.get({
        owner: user.login,
        repo: repoName
      });
      console.log(`✓ Repository already exists`);
      console.log(`📍 URL: ${existingRepo.html_url}`);
      return existingRepo.clone_url;
    } catch (err: any) {
      if (err.status !== 404) throw err;
    }
    
    const { data: repo } = await octokit.rest.repos.createForAuthenticatedUser({
      name: repoName,
      description: 'In The Pocket - Live drumming show platform',
      private: false,
      auto_init: false
    });
    
    console.log(`✓ Repository created`);
    console.log(`📍 URL: ${repo.html_url}`);
    return repo.clone_url;
  } catch (error: any) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

createRepoAndPush();
