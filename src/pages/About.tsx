import React from 'react'
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components'
import { Github, ExternalLink, Heart, Bug, Star } from 'lucide-react'

const AboutPage: React.FC = () => {
  const appInfo = {
    name: 'ORDA Launcher',
    version: '0.1.0',
    description: 'A modern Minecraft launcher built with performance and user experience in mind.',
    author: 'ORDA Team',
    license: 'MIT',
    repository: 'https://github.com/orda/orda-launcher',
    website: 'https://orda.dev',
  }

  const contributors = [
    { name: 'Developer One', role: 'Lead Developer', avatar: '👨‍💻' },
    { name: 'Developer Two', role: 'UI/UX Designer', avatar: '👩‍🎨' },
    { name: 'Developer Three', role: 'Backend Engineer', avatar: '👨‍💻' },
  ]

  const technologies = [
    'React 18',
    'TypeScript',
    'Tailwind CSS',
    'Zustand',
    'Electron',
    'Vite',
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="mx-auto w-20 h-20 bg-primary-600 rounded-2xl flex items-center justify-center mb-4">
          <span className="text-3xl font-bold text-white">O</span>
        </div>
        <h1 className="text-3xl font-bold text-secondary-900 dark:text-white mb-2">
          {appInfo.name}
        </h1>
        <p className="text-lg text-secondary-600 dark:text-secondary-400 mb-4">
          Version {appInfo.version}
        </p>
        <p className="max-w-2xl mx-auto text-secondary-600 dark:text-secondary-400">
          {appInfo.description}
        </p>
      </div>

      {/* Links */}
      <div className="flex justify-center space-x-4">
        <Button variant="outline" onClick={() => window.open(appInfo.repository, '_blank')}>
          <Github className="h-4 w-4 mr-2" />
          GitHub
        </Button>
        <Button variant="outline" onClick={() => window.open(appInfo.website, '_blank')}>
          <ExternalLink className="h-4 w-4 mr-2" />
          Website
        </Button>
        <Button variant="outline">
          <Bug className="h-4 w-4 mr-2" />
          Report Bug
        </Button>
        <Button variant="outline">
          <Star className="h-4 w-4 mr-2" />
          Request Feature
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* About */}
        <Card>
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-secondary-600 dark:text-secondary-400">License</span>
                <span className="font-medium text-secondary-900 dark:text-white">{appInfo.license}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-600 dark:text-secondary-400">Author</span>
                <span className="font-medium text-secondary-900 dark:text-white">{appInfo.author}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-600 dark:text-secondary-400">Build Date</span>
                <span className="font-medium text-secondary-900 dark:text-white">
                  {new Date().toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-600 dark:text-secondary-400">Platform</span>
                <span className="font-medium text-secondary-900 dark:text-white">
                  {navigator.platform}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-secondary-200 dark:border-secondary-700">
              <p className="text-sm text-secondary-600 dark:text-secondary-400">
                Made with <Heart className="inline h-4 w-4 text-error-500" /> by the ORDA team
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Technologies */}
        <Card>
          <CardHeader>
            <CardTitle>Technologies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {technologies.map((tech) => (
                <div
                  key={tech}
                  className="px-3 py-2 bg-secondary-100 dark:bg-secondary-800 rounded-lg text-sm text-secondary-700 dark:text-secondary-300"
                >
                  {tech}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Contributors */}
        <Card>
          <CardHeader>
            <CardTitle>Contributors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {contributors.map((contributor) => (
                <div key={contributor.name} className="flex items-center space-x-3">
                  <div className="text-2xl">{contributor.avatar}</div>
                  <div>
                    <p className="font-medium text-secondary-900 dark:text-white">
                      {contributor.name}
                    </p>
                    <p className="text-sm text-secondary-600 dark:text-secondary-400">
                      {contributor.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Support */}
        <Card>
          <CardHeader>
            <CardTitle>Support</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium text-secondary-900 dark:text-white mb-2">
                Need Help?
              </h4>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-3">
                Check out our documentation and community resources
              </p>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full">
                  Documentation
                </Button>
                <Button variant="outline" size="sm" className="w-full">
                  Discord Community
                </Button>
                <Button variant="outline" size="sm" className="w-full">
                  FAQ
                </Button>
              </div>
            </div>

            <div className="pt-4 border-t border-secondary-200 dark:border-secondary-700">
              <h4 className="font-medium text-secondary-900 dark:text-white mb-2">
                Acknowledgments
              </h4>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">
                Special thanks to the Minecraft modding community and all the open-source projects that make this launcher possible.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Changelog */}
      <Card>
        <CardHeader>
          <CardTitle>What's New</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border-l-4 border-primary-500 pl-4">
              <h4 className="font-medium text-secondary-900 dark:text-white">
                Version 0.1.0 - Initial Release
              </h4>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">
                Initial release of ORDA Launcher with core features including version management, profile creation, and download management.
              </p>
              <ul className="mt-2 text-sm text-secondary-600 dark:text-secondary-400 space-y-1">
                <li>• Modern, responsive user interface</li>
                <li>• Minecraft version management</li>
                <li>• Profile system with custom configurations</li>
                <li>• Download management with progress tracking</li>
                <li>• Dark mode support</li>
                <li>• Notification system</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AboutPage