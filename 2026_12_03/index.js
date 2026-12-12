import express from 'express'
import {PrismaClient} from "./generated/client.js";
const prisma = new PrismaClient();
const app = express()
import {MongoClient} from 'mongodb'
const url = "mongodb://localhost:27017/mydb";
const db = await MongoClient.connect(url);
const dbo = await db.db("mydb")
/*try {
  const db = await MongoClient.connect(url)
  console.log('Database created!')
  await db.close()
} catch (e) {
  throw e
}*/
/*try {
  const db = await MongoClient.connect(url)
  const dbo = await db.db('mydb')
  try {
    await dbo.createCollection('errorLogs')
    console.log('Collection created')
  } catch (e) {
    throw e
  }
  await db.close()
} catch (e) {
  throw e
}*/
app.use(express.json())

const accessLog = dbo.collection("accessLog");
const errorLog = dbo.collection("errorLog");

app.use((req,res,next)=>{
  const start = Date.now();
  res.on('finish', async ()=>{
    const log={
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      userAgent: req.headers['user-agent'],
      timeStamp: Date.now(),
      responseTimeStamp: Date.now() - start
    }
    try{
      await accessLog.insertOne(log)
    }
    catch (err){
      console.log(err)
    }
  })
  next()
})

app.get('/', (req, res) => {
  res.send("insomnias calling😘")
})

app.post('/createPost', async (req, res, next) => {
  try{
    const cPost = await prisma.post.create({
      data:{
        content: req.body.content,
        author: {connect: {id: Number(req.body.userId)}},
      },
      include: {
        author: true
      }
    })
    res.json(cPost)
  }
  catch (err){
    next(err)
  }
})
app.post('/createUser', async (req, res, next) => {
  try{
    const cAuth = await prisma.author.create({
      data:{
        username: req.body.username,
      }
    })
    res.json(cAuth)
  }
  catch (err){
    next(err)
  }
})
app.post('/createComment', async (req, res, next) => {
  try
  {
    const cComm = await prisma.comment.create({
      data: {
        content: req.body.content,
        author: {connect: {id: Number(req.body.userId)}},
        post: {connect: {id: Number(req.body.postId)}}
      },
      include: {author: true, post: true}
    })
    res.json(cComm)
  }
  catch (err){
    next(err)
  }
})
app.get('/post/:id', async (req, res, next) => {
  try{
  const gPost = await prisma.post.findMany({
    where: {
      id: Number(req.params.id)
    },
    include: {author: true, comment: true}
  })
  res.json(gPost)
  }
  catch (err){
    next(err)
  }
})
app.get('/comment/:id', async (req, res, next) => {
  try{
  const gComm = await prisma.comment.findMany({
    where: {
      id: Number(req.params.id),
    },
    include: {author: true,
      post: true}
  })
  res.json(gComm)
    }
    catch (err){
    next(err)
    }
})
app.put('/post/:id', async (req, res, next) => {
  try{
    const uPost = await prisma.post.update({
      data: {
        content: req.body.content
      },
      where: {
        id: Number(req.params.id)
      }
    })
    res.json(uPost)
  }
  catch(err)
  {
    next(err)
  }
})
app.put('/comment/:id', async (req, res, next) => {
  try{
    const uComm = await prisma.comment.update({
      data: {
        content: req.body.content
      },
      where: {
        id: Number(req.params.id)
      }
    })
    res.json(uComm)
  }
  catch(err)
  {
    next(err)
  }
})
app.put('/user/:id', async (req, res, next) => {
  try{
    const uUser = await prisma.author.update({
      data: {
        username: req.body.username
      },
      where: {
        id: Number(req.params.id)
      }
    })
    console.log(uUser)
  }
  catch (err){
    next(err)
  }
})
app.delete('/comment/:id', async (req, res, next) => {
  try{
    const dComment = await prisma.comment.delete({
      where: {
        id: Number(req.params.id)
      },
    })
    console.log(dComment)
  }
  catch(err){
    next(err)
  }
})
app.delete('/post/:id', async (req, res, next) => {
  try{
    const dComment = await prisma.comment.deleteMany({
      where: {
        postId: Number(req.params.id)
      },
    })
    const dPost = await prisma.post.delete({
      where: {
        id: Number(req.params.id)
      },
    })
    res.json(dPost, dComment)
  }
  catch (err){
    next(err)
  }
})
app.use((req,res,next)=>{
  res.status(404)
  next()
})
app.use(async (req,res,next,err)=>{
  const errLog = {
    message: err.message,
    method: req.method,
    url: req.originalUrl,
    stack: err.stack,
    timestamp: new Date(),
  }
  try{
    await errorLog.insertOne(errLog)
  }
  catch(err){
    console.log(err)
  }
})
app.listen(6767, () => {
  console.log('App is running on http://localhost:6767')
})
