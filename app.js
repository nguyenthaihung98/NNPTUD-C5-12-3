var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
let mongoose = require('mongoose')

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter); // existing view resource
app.use('/api/v1/users', require('./routes/users'));
app.use('/api/v1/roles', require('./routes/roles'));
app.use('/api/v1/products', require('./routes/products'));
app.use('/api/v1/categories', require('./routes/categories'))

// Cập nhật kết nối Atlas MongoDB
const atlasUri = 'mongodb+srv://nguyenthaihung73410_db_user:abc%401234@cluster0.k7ftvvl.mongodb.net/NNPTUD-C5?retryWrites=true&w=majority';

mongoose.connect(atlasUri)
  .then(() => {
    console.log('MongoDB Atlas connected');
  })
  .catch(err => {
    console.error('MongoDB Atlas connect failed', err);
  });

mongoose.connection.on('disconnecting', function () {
  console.log('disconnected');
});

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
