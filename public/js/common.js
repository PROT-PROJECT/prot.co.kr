function menuOpen(){
	$("html , body , .header-all").addClass("fixed");
}

function menuClose(){
	$("html , body , .header-all").removeClass("fixed");
}

function rightToggle(){
	$("header .header-fixed").toggleClass("active");
}

$(document).on("click", ".header-all .all-body-my button", function(){
	var parents = $(this).parent("li");

	parents.toggleClass("active");
	parents.siblings().removeClass("active");
});

$(document).on("click", ".table-box .table-body .toggle", function(){
	var table = $(this).closest("table");
	var parents = $(this).closest("tr");
	var row = parents.next("tr.toggle-row");

	row.toggleClass("active");
	table.find("tr.toggle-row").not(row).removeClass("active");
});

$(document).on("change",".select-box select",function(){
	var box = $(this).closest(".select-box");
	var opt = $(this).find("option:selected").val();
	var redex = /\s/ig;
	var value = opt.toString().replace(redex, "").length;

	if(value > 0){
		box.addClass("active");
	}else{
		box.removeClass("active");	   
	}
});

$(document).on("click", ".faq-list-box .list-head a", function(){
	var parents = $(this).closest("li");

	parents.toggleClass("active");
	parents.siblings().removeClass("active");
});

$(document).on("click", ".view-left-list dl a", function(){
	var dl = $(this).closest(".view-left-list").find("dl");
	var parents = $(this).closest("dd");

	parents.addClass("active");
	dl.find("dd").not(parents).removeClass("active");
});

$(document).on("click", ".tab-box .tab", function(){
	var parents = $(this).parent("li");
	var index = parents.index();
	var content = $(this).closest(".tab-box").siblings(".tab-content-box").find(".content");

	parents.addClass("active");
	parents.siblings().removeClass("active");
	content.not(content.eq(index)).removeClass("active");
	content.eq(index).addClass("active");
});

$(document).on("click", ".item-detail-box a", function(){
	var parents = $(this).closest(".item-detail-box");

	parents.toggleClass("active");
});

$(window).scroll(function(){
	var scl = $(this).scrollTop();
	var header = $(".header-top").offset().top;

	if(scl > header){
		$("header").addClass("scroll");
	}else{
		$("header").removeClass("scroll");
	}
});

