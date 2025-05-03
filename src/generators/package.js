import fs from 'fs';
import path from 'path';

export async function generatePackageJson(projectDir, options) {
  const projectName = path.basename(projectDir);
  
  // Base dependencies
  const dependencies = {
    "express": "^4.18.2",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "morgan": "^1.10.0",
    "winston": "^3.11.0",
    "express-validator": "^7.0.1"
  };
  
  // Base dev dependencies
  const devDependencies = {
    "eslint": "^8.56.0",
    "nodemon": "^3.0.2",
    "prettier": "^3.1.1"
  };
  
  
  // Database dependencies
  if (options.database === 'MongoDB') {
    dependencies["mongoose"] = "^8.0.3";
  } else if (options.database === 'PostgreSQL') {
    dependencies["pg"] = "^8.11.3";
    dependencies["sequelize"] = "^6.35.2";
  } else if (options.database === 'MySQL') {
    dependencies["mysql2"] = "^3.6.5";
    dependencies["sequelize"] = "^6.35.2";
  }
  
  // Authentication dependencies
  if (options.includeAuth && options.authType && options.authType !== 'None') {
    if (options.authType === 'JWT') {
      dependencies["jsonwebtoken"] = "^9.0.2";
      dependencies["bcrypt"] = "^5.1.1";
    } else if (options.authType === 'Passport') {
      dependencies["passport"] = "^0.7.0";
      dependencies["passport-jwt"] = "^4.0.1";
      dependencies["bcrypt"] = "^5.1.1";
    }
  }
  
  if (options.includeTesting && options.testingFramework && options.testingFramework !== 'None') {
    if (options.testingFramework === 'Jest') {
      devDependencies["jest"] = "^29.7.0";
      devDependencies["supertest"] = "^6.3.3";
    } else if (options.testingFramework === 'Mocha') {
      devDependencies["mocha"] = "^10.2.0";
      devDependencies["chai"] = "^4.3.10";
      devDependencies["supertest"] = "^6.3.3";
    }
  }
  
  const scripts = {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "lint": "eslint . --ext .js",
    "format": "prettier --write \"src/**/*.js\""
  };
  if (options.language === 'TypeScript') {
    scripts["build"] = "tsc";
  }
  if (options.includeTesting && options.testingFramework === 'Jest') {
    scripts["test"] = "jest";
    scripts["test:watch"] = "jest --watch";
  } else if (options.includeTesting && options.testingFramework === 'Mocha') {
    scripts["test"] = "mocha \"src/**/*.test.js\"";
    scripts["test:watch"] = "mocha --watch \"src/**/*.test.js\"";
  }
  
  const packageJson = {
    name: projectName.toLowerCase().replace(/\s+/g, '-'),
    version: "1.0.0",
    description: `${projectName} - Express.js application`,
    main: "src/server.js",
    type: "module",
    scripts,
    keywords: ["express", "api"],
    author: "",
    license: "MPL-2.0",
    dependencies,
    devDependencies
  };
  
  fs.writeFileSync(
    path.join(projectDir, 'package.json'),
    JSON.stringify(packageJson, null, 2)
  );
}