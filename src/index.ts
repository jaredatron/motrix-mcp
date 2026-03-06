import { start } from './server.js'

start()
  .then(() => {
    console.log('Server started')
  })
  .catch((error) => {
    console.error('Error starting server', error)
    process.exit(1)
  })
